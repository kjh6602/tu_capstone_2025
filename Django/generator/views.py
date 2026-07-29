# generator/views.py
import sys
import os
import json
import time
from io import BytesIO
import base64

sys.path.append(os.path.abspath(os.path.join(os.path.dirname(__file__), "../../GAN")))
sys.path.append(os.path.abspath(os.path.join(os.path.dirname(__file__), "../..")))

from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.parsers import JSONParser, MultiPartParser, FormParser
from rest_framework.permissions import IsAuthenticated, AllowAny
from rest_framework import status
from django.http import FileResponse
from django.core.files.base import ContentFile
from django.views.decorators.csrf import csrf_exempt
from django.utils.decorators import method_decorator
from django.conf import settings

# GAN Lazy Loading (메모리 절약)
generate_image = None
generate_image_with_validation = None
CLOTHINGGAN_AVAILABLE = None

def load_clothinggan():
    """필요할 때만 GAN 로드"""
    global generate_image, generate_image_with_validation, CLOTHINGGAN_AVAILABLE
    
    if CLOTHINGGAN_AVAILABLE is not None:
        return CLOTHINGGAN_AVAILABLE
    
    try:
        from GAN.clothing import generate_image as _gen_img, generate_image_with_validation as _gen_img_val
        generate_image = _gen_img
        generate_image_with_validation = _gen_img_val
        print("[DEBUG] GAN 모듈 lazy loading 성공")
        CLOTHINGGAN_AVAILABLE = True
        return True
    except ImportError as e:
        print(f"[WARNING] GAN lazy loading 실패: {e}")
        try:
            from GAN.clothing import generate_image as _gen_img
            generate_image = _gen_img
            generate_image_with_validation = None
            CLOTHINGGAN_AVAILABLE = True
            return True
        except ImportError as e2:
            print(f"[ERROR] GAN 완전 실패: {e2}")
            # 더미 함수로 대체
            def dummy_generate_image(*args, **kwargs):
                from PIL import Image
                import numpy as np
                img_array = np.full((200, 200, 3), [255, 0, 0], dtype=np.uint8)
                return Image.fromarray(img_array)
            
            generate_image = dummy_generate_image
            generate_image_with_validation = None
            CLOTHINGGAN_AVAILABLE = False
            return False

from .models import GeneratedImage, ImageCollection, CollectionItem
from .serializers import (
    GeneratedImageSerializer, 
    ImageCollectionSerializer, 
    ImageCollectionCreateSerializer,
    CollectionItemSerializer
)

def validate_and_constrain_params(params):
    """파라미터 유효성 검사 및 안전 범위로 제한"""
    # 안전한 파라미터 범위 정의 (디자이너 친화적)
    safe_constraints = {
        'seed1': (0, 999999),
        'seed2': (0, 999999),
        'content': (0.0, 1.0),
        'style': (0.0, 1.0),
        'c0': (-5.0, 5.0),    # 소매 길이 & 핏 - 안전한 범위
        'c1': (-5.0, 5.0),    # 의상 스타일 - 안전한 범위
        'c6': (-3.0, 3.0)     # 네크라인 - 더 보수적인 범위
    }
    
    constrained_params = {}
    warnings = []
    
    for key, value in params.items():
        if key in safe_constraints:
            min_val, max_val = safe_constraints[key]
            original_value = value
            
            # 값이 범위를 벗어나면 제한
            constrained_value = max(min_val, min(max_val, float(value)))
            constrained_params[key] = constrained_value
            
            # 값이 변경되었으면 경고 추가
            if abs(original_value - constrained_value) > 0.001:
                warnings.append(f"{key}: {original_value:.1f} → {constrained_value:.1f} (안전 범위로 조정됨)")
        else:
            constrained_params[key] = value
    
    return constrained_params, warnings

def check_param_combination_validity(params):
    """파라미터 조합의 유효성 검사"""
    warnings = []
    
    # 극단적인 조합 체크
    c_params = [abs(params.get('c0', 0)), abs(params.get('c1', 0)), abs(params.get('c6', 0))]
    extreme_count = sum(1 for val in c_params if val > 3.0)
    
    if extreme_count >= 2:
        warnings.append("⚠️ 너무 많은 극단값이 설정되었습니다. 의상이 아닌 결과가 나올 수 있습니다.")
    
    # 비현실적인 조합 체크 (예: 매우 긴 소매 + 노출이 심한 네크라인)
    if params.get('c0', 0) > 3 and params.get('c6', 0) > 2:
        warnings.append("⚠️ 소매 길이와 네크라인 설정이 상충됩니다. 결과가 부자연스러울 수 있습니다.")
    
    # 매우 극단적인 개별 값 체크
    for key, value in params.items():
        if key in ['c0', 'c1'] and abs(value) > 4:
            warnings.append(f"⚠️ {key} 값이 매우 극단적입니다. 더 적당한 값을 권장합니다.")
        elif key == 'c6' and abs(value) > 2.5:
            warnings.append(f"⚠️ 네크라인 값이 극단적입니다. 더 보수적인 값을 권장합니다.")
    
    return warnings

@method_decorator(csrf_exempt, name='dispatch')
class GenerateImageView(APIView):
    permission_classes = [IsAuthenticated]
    parser_classes = [JSONParser]

    def post(self, request):
        # GAN lazy loading
        if not load_clothinggan():
            return Response({
                "error": "GAN 모듈을 로드할 수 없습니다",
                "message": "AI 모델이 일시적으로 사용할 수 없습니다"
            }, status=status.HTTP_503_SERVICE_UNAVAILABLE)
        
        data = request.data
        
        # 원본 파라미터 수집
        original_params = {
            "seed1": int(data.get("seed1", 0)),
            "seed2": int(data.get("seed2", 0)),
            "content": float(data.get("content", 0.5)),
            "style": float(data.get("style", 0.5)),
            "c0": float(data.get("c0", 0.0)),
            "c1": float(data.get("c1", 0.0)),
            "c6": float(data.get("c6", 0.0))
        }
        
        # 파라미터 검증 및 제한
        constrained_params, constraint_warnings = validate_and_constrain_params(original_params)
        combination_warnings = check_param_combination_validity(constrained_params)
        
        # 검증된 파라미터 추출
        web_seed1 = constrained_params["seed1"]
        web_seed2 = constrained_params["seed2"]
        web_content = constrained_params["content"]
        web_style = constrained_params["style"]
        web_c0 = constrained_params["c0"]
        web_c1 = constrained_params["c1"]
        web_c6 = constrained_params["c6"]
        
        # 모델 생성을 위해 전체 파라미터 구성 (공개되지 않은 것들은 기본값)
        truncation = 0.5  # 기본값
        start_layer = 0   # 기본값
        end_layer = 14    # 기본값
        c_vals = [
            web_c0,  # C0: 웹에 공개됨
            web_c1,  # C1: 웹에 공개됨
            0.0,     # C2: 공개 안됨, 기본값
            0.0,     # C3: 공개 안됨, 기본값
            0.0,     # C4: 공개 안됨, 기본값
            0.0,     # C5: 공개 안됨, 기본값
            web_c6   # C6: 웹에 공개됨
        ]

        try:
            # 검증 로직이 포함된 모델 함수 호출 (사용 가능한 경우)
            if generate_image_with_validation:
                input_im, output_im, ai_warnings = generate_image_with_validation(
                    web_seed1, web_seed2, web_content, web_style, 
                    truncation, *c_vals, start_layer, end_layer
                )
                # AI 엔진의 경고를 기존 경고에 추가
                combination_warnings.extend(ai_warnings)
            else:
                # fallback: 기본 함수 사용
                input_im, output_im = generate_image(
                    web_seed1, web_seed2, web_content, web_style, 
                    truncation, *c_vals, start_layer, end_layer
                )
        except (ValueError, RuntimeError) as e:
            return Response({
                "error": f"이미지 생성 중 오류가 발생했습니다: {str(e)}",
                "message": "파라미터를 조정하여 다시 시도해주세요."
            }, status=status.HTTP_400_BAD_REQUEST)
        except Exception as e:
            # 예상치 못한 오류의 경우 기존 함수로 fallback
            try:
                input_im, output_im = generate_image(
                    web_seed1, web_seed2, web_content, web_style, 
                    truncation, *c_vals, start_layer, end_layer
                )
                combination_warnings.append("⚠️ 기본 생성 모드로 전환되었습니다.")
            except Exception as fallback_error:
                return Response({
                    "error": f"이미지 생성 실패: {str(fallback_error)}",
                    "message": "파라미터를 조정하여 다시 시도해주세요."
                }, status=status.HTTP_400_BAD_REQUEST)
        
        def pil_to_base64(pil_img):
            buffer = BytesIO()
            pil_img.save(buffer, format="PNG")
            return base64.b64encode(buffer.getvalue()).decode()

        # 자동 저장 옵션이 있는 경우 DB에 저장
        if data.get("save_to_collection", False):
            # 이미지를 파일로 저장 (경로 개선)
            import os
            from django.core.files.storage import default_storage
            
            # generated_images 디렉토리 생성
            generated_dir = os.path.join(settings.MEDIA_ROOT, 'generated_images')
            os.makedirs(generated_dir, exist_ok=True)
            
            # 고유한 파일명 생성
            timestamp = int(time.time())
            output_filename = f"generated_images/generated_{web_seed1}_{web_seed2}_{timestamp}.png"
            input_filename = f"generated_images/input_{web_seed1}_{web_seed2}_{timestamp}.png"
            
            output_buffer = BytesIO()
            output_im.save(output_buffer, format='PNG')
            output_file = ContentFile(output_buffer.getvalue(), output_filename)
            
            input_buffer = BytesIO()
            input_im.save(input_buffer, format='PNG')
            input_file = ContentFile(input_buffer.getvalue(), input_filename)
            
            # DB에 저장 - 웹에 공개된 파라미터들만 저장 (5-6개)
            generated_img = GeneratedImage.objects.create(
                user=request.user,
                image=output_file,
                input_image=input_file,
                seed1=web_seed1,     # 웹 공개
                seed2=web_seed2,     # 웹 공개
                content=web_content, # 웹 공개 (Structure)
                style=web_style,     # 웹 공개 (Style)
                c0=web_c0,          # 웹 공개 (Sleeve & Size)
                c1=web_c1,          # 웹 공개 (Dress - Jacket)
                c6=web_c6           # 웹 공개 (Less Cleavage)
            )
            
            # 컬렉션에 추가
            collection_id = data.get("collection_id")
            if collection_id:
                try:
                    collection = ImageCollection.objects.get(id=collection_id, user=request.user)
                    CollectionItem.objects.create(
                        collection=collection,
                        image=generated_img,
                        order=collection.items.count()
                    )
                except ImageCollection.DoesNotExist:
                    pass

            response_data = {
                "input_image": pil_to_base64(input_im),
                "output_image": pil_to_base64(output_im),
                "saved_image_id": generated_img.id
            }
            # 경고 메시지가 있으면 추가
            all_warnings = constraint_warnings + combination_warnings
            if all_warnings:
                response_data["warnings"] = all_warnings
            return Response(response_data)

        response_data = {
            "input_image": pil_to_base64(input_im),
            "output_image": pil_to_base64(output_im)
        }
        # 경고 메시지가 있으면 추가
        all_warnings = constraint_warnings + combination_warnings
        if all_warnings:
            response_data["warnings"] = all_warnings
        return Response(response_data)

@method_decorator(csrf_exempt, name='dispatch')
class ImageCollectionListCreateView(APIView):
    permission_classes = [AllowAny]
    
    def get(self, request):
        # 비로그인 사용자의 경우 빈 리스트 반환
        if request.user.is_anonymous:
            return Response([], status=status.HTTP_200_OK)
            
        collections = ImageCollection.objects.filter(user=request.user)
        serializer = ImageCollectionSerializer(collections, many=True, context={'request': request})
        return Response(serializer.data)
    
    def post(self, request):
        serializer = ImageCollectionCreateSerializer(data=request.data)
        if serializer.is_valid():
            collection = serializer.save(user=request.user)
            return_serializer = ImageCollectionSerializer(collection, context={'request': request})
            return Response(return_serializer.data, status=status.HTTP_201_CREATED)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

@method_decorator(csrf_exempt, name='dispatch')
class ImageCollectionDetailView(APIView):
    permission_classes = [IsAuthenticated]
    
    def get_object(self, pk, user):
        try:
            return ImageCollection.objects.get(pk=pk, user=user)
        except ImageCollection.DoesNotExist:
            return None
    
    def get(self, request, pk):
        collection = self.get_object(pk, request.user)
        if not collection:
            return Response({'error': 'Collection not found'}, status=status.HTTP_404_NOT_FOUND)
        
        serializer = ImageCollectionSerializer(collection, context={'request': request})
        return Response(serializer.data)
    
    def put(self, request, pk):
        collection = self.get_object(pk, request.user)
        if not collection:
            return Response({'error': 'Collection not found'}, status=status.HTTP_404_NOT_FOUND)
        
        serializer = ImageCollectionCreateSerializer(collection, data=request.data)
        if serializer.is_valid():
            serializer.save()
            return_serializer = ImageCollectionSerializer(collection, context={'request': request})
            return Response(return_serializer.data)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)
    
    def patch(self, request, pk):
        collection = self.get_object(pk, request.user)
        if not collection:
            return Response({'error': 'Collection not found'}, status=status.HTTP_404_NOT_FOUND)
        
        serializer = ImageCollectionCreateSerializer(collection, data=request.data, partial=True)
        if serializer.is_valid():
            serializer.save()
            return_serializer = ImageCollectionSerializer(collection, context={'request': request})
            return Response(return_serializer.data)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)
    
    def delete(self, request, pk):
        collection = self.get_object(pk, request.user)
        if not collection:
            return Response({'error': 'Collection not found'}, status=status.HTTP_404_NOT_FOUND)
        
        collection.delete()
        return Response(status=status.HTTP_204_NO_CONTENT)

@method_decorator(csrf_exempt, name='dispatch')
class AddImageToCollectionView(APIView):
    permission_classes = [IsAuthenticated]
    
    def post(self, request):
        image_id = request.data.get('image_id')
        collection_id = request.data.get('collection_id')
        
        try:
            image = GeneratedImage.objects.get(id=image_id, user=request.user)
            collection = ImageCollection.objects.get(id=collection_id, user=request.user)
            
            # 이미 컬렉션에 있는지 확인
            if CollectionItem.objects.filter(collection=collection, image=image).exists():
                return Response({'error': 'Image already in collection'}, status=status.HTTP_400_BAD_REQUEST)
            
            collection_item = CollectionItem.objects.create(
                collection=collection,
                image=image,
                order=collection.items.count()
            )
            
            serializer = CollectionItemSerializer(collection_item)
            return Response(serializer.data, status=status.HTTP_201_CREATED)
            
        except (GeneratedImage.DoesNotExist, ImageCollection.DoesNotExist):
            return Response({'error': 'Image or Collection not found'}, status=status.HTTP_404_NOT_FOUND)

@method_decorator(csrf_exempt, name='dispatch')
class CheckImageInCollectionView(APIView):
    """AI 생성 이미지가 컬렉션에 이미 있는지 확인하는 API"""
    permission_classes = [IsAuthenticated]
    
    def post(self, request):
        image_id = request.data.get('image_id')
        collection_id = request.data.get('collection_id')
        
        try:
            image = GeneratedImage.objects.get(id=image_id)
            collection = ImageCollection.objects.get(id=collection_id, user=request.user)
            
            exists = CollectionItem.objects.filter(
                collection=collection,
                image=image
            ).exists()
            
            return Response({'exists': exists})
            
        except (GeneratedImage.DoesNotExist, ImageCollection.DoesNotExist):
            return Response({'error': 'Image or Collection not found'}, status=status.HTTP_404_NOT_FOUND)

@method_decorator(csrf_exempt, name='dispatch')
class CheckUploadImageInCollectionView(APIView):
    """일반 업로드 이미지가 컬렉션에 이미 있는지 확인하는 API"""
    permission_classes = [IsAuthenticated]
    
    def post(self, request):
        from blog.models import PostImage
        
        post_image_id = request.data.get('post_image_id')
        collection_id = request.data.get('collection_id')
        
        try:
            post_image = PostImage.objects.get(id=post_image_id)
            collection = ImageCollection.objects.get(id=collection_id, user=request.user)
            
            exists = CollectionItem.objects.filter(
                collection=collection,
                post_image=post_image
            ).exists()
            
            return Response({'exists': exists})
            
        except (PostImage.DoesNotExist, ImageCollection.DoesNotExist):
            return Response({'error': 'Image or Collection not found'}, status=status.HTTP_404_NOT_FOUND)

@method_decorator(csrf_exempt, name='dispatch')
class AddUploadImageToCollectionView(APIView):
    """일반 업로드 이미지를 컬렉션에 저장하는 API"""
    permission_classes = [IsAuthenticated]
    
    def post(self, request):
        from blog.models import PostImage
        
        post_image_id = request.data.get('post_image_id')
        collection_id = request.data.get('collection_id')
        
        try:
            # PostImage 소유자 확인 (해당 포스트의 작성자인지 확인)
            post_image = PostImage.objects.get(id=post_image_id)
            if post_image.post.author != request.user:
                return Response({'error': 'Permission denied'}, status=status.HTTP_403_FORBIDDEN)
            
            collection = ImageCollection.objects.get(id=collection_id, user=request.user)
            
            # 이미 컬렉션에 있는지 확인
            if CollectionItem.objects.filter(collection=collection, post_image=post_image).exists():
                return Response({'error': 'Image already in collection'}, status=status.HTTP_400_BAD_REQUEST)
            
            collection_item = CollectionItem.objects.create(
                collection=collection,
                post_image=post_image,
                order=collection.items.count()
            )
            
            serializer = CollectionItemSerializer(collection_item, context={'request': request})
            return Response(serializer.data, status=status.HTTP_201_CREATED)
            
        except PostImage.DoesNotExist:
            return Response({'error': 'Upload image not found'}, status=status.HTTP_404_NOT_FOUND)
        except ImageCollection.DoesNotExist:
            return Response({'error': 'Collection not found'}, status=status.HTTP_404_NOT_FOUND)

@method_decorator(csrf_exempt, name='dispatch')
class MyGeneratedImagesView(APIView):
    permission_classes = [IsAuthenticated]
    
    def get(self, request):
        images = GeneratedImage.objects.filter(user=request.user).order_by('-created_at')
        serializer = GeneratedImageSerializer(images, many=True, context={'request': request})
        return Response(serializer.data)

@method_decorator(csrf_exempt, name='dispatch')
class SaveColorChangedImageToCollectionView(APIView):
    """색상변경 결과 이미지를 컬렉션에 저장하는 API"""
    permission_classes = [IsAuthenticated]
    parser_classes = [MultiPartParser, FormParser]
    
    def post(self, request):
        try:
            print(f"[DEBUG] SaveColorChangedImageToCollectionView - 요청 받음")
            print(f"[DEBUG] 사용자: {request.user}")
            print(f"[DEBUG] 요청 데이터: {request.data}")
            print(f"[DEBUG] 파일 데이터: {list(request.FILES.keys())}")
            
            # 필수 데이터 검증
            if 'image' not in request.FILES:
                print(f"[ERROR] 이미지 파일이 없음")
                return Response({'error': '이미지 파일이 필요합니다'}, status=status.HTTP_400_BAD_REQUEST)
            
            image_file = request.FILES['image']
            print(f"[DEBUG] 이미지 파일: {image_file.name}, 크기: {image_file.size}, 타입: {image_file.content_type}")
            
            # 컬렉션 이름 가져오기 (기본값 설정)
            collection_name = request.data.get('collection_name', f'색상변경_{time.strftime("%Y-%m-%d")}')
            print(f"[DEBUG] 컬렉션 이름: {collection_name}")
            
            # GeneratedImage 생성 (색상변경 결과)
            print(f"[DEBUG] GeneratedImage 생성 시작")
            generated_image = GeneratedImage.objects.create(
                user=request.user,
                image=image_file,
                image_type='color_changed',  # 색상변경 이미지로 표시
                # 색상변경 이미지는 기본 파라미터 사용
                seed1=1,
                seed2=2,
                content=0.5,
                style=0.5,
                c0=0.0,
                c1=0.0,
                c6=0.0
            )
            print(f"[DEBUG] GeneratedImage 생성 완료: ID {generated_image.id}")
            
            # 컬렉션 찾기 또는 생성
            print(f"[DEBUG] 컬렉션 찾기/생성 시작")
            collection, created = ImageCollection.objects.get_or_create(
                name=collection_name,
                user=request.user,
                defaults={
                    'description': '색상변경 결과 이미지',
                    'is_public': False
                }
            )
            print(f"[DEBUG] 컬렉션 처리 완료: ID {collection.id}, 새로 생성: {created}")
            
            # 컬렉션에 이미지 추가
            print(f"[DEBUG] CollectionItem 생성 시작")
            collection_item = CollectionItem.objects.create(
                collection=collection,
                image=generated_image,
                order=collection.items.count()
            )
            print(f"[DEBUG] CollectionItem 생성 완료: ID {collection_item.id}")
            
            # 응답 데이터
            response_data = {
                'message': '색상변경 이미지가 성공적으로 저장되었습니다',
                'collection_id': collection.id,
                'collection_name': collection.name,
                'image_id': generated_image.id,
                'created_new_collection': created
            }
            
            print(f"[DEBUG] 응답 데이터: {response_data}")
            return Response(response_data, status=status.HTTP_201_CREATED)
            
        except Exception as e:
            print(f"[ERROR] 저장 중 오류: {str(e)}")
            import traceback
            traceback.print_exc()
            return Response({'error': f'저장 중 오류가 발생했습니다: {str(e)}'}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)

@method_decorator(csrf_exempt, name='dispatch')
class MyClothingCollectionsView(APIView):
    permission_classes = [IsAuthenticated]
    
    def get(self, request):
        collections = ImageCollection.objects.filter(user=request.user).order_by('-created_at')
        serializer = ImageCollectionSerializer(collections, many=True, context={'request': request})
        return Response(serializer.data)

@method_decorator(csrf_exempt, name='dispatch')
class PublicGeneratedImagesView(APIView):
    permission_classes = [IsAuthenticated]
    
    def get(self, request):
        # 공개된 컬렉션의 이미지들만 조회 (본인 제외)
        public_images = GeneratedImage.objects.filter(
            collectionitem__collection__is_public=True
        ).exclude(user=request.user).distinct().order_by('-created_at')
        
        serializer = GeneratedImageSerializer(public_images, many=True, context={'request': request})
        return Response(serializer.data)

@method_decorator(csrf_exempt, name='dispatch')
class SaveImageToMyCollectionView(APIView):
    permission_classes = [IsAuthenticated]
    
    def post(self, request):
        image_id = request.data.get('image_id')
        collection_id = request.data.get('collection_id')
        
        try:
            # 다른 사용자의 이미지 가져오기
            original_image = GeneratedImage.objects.get(id=image_id)
            
            # 본인 이미지는 저장 불가
            if original_image.user == request.user:
                return Response({'error': 'Cannot save your own image'}, status=status.HTTP_400_BAD_REQUEST)
            
            # 내 컬렉션 가져오기
            collection = ImageCollection.objects.get(id=collection_id, user=request.user)
            
            # 웹에 공개된 파라미터만 복사하여 내 계정으로 생성
            copied_image = GeneratedImage.objects.create(
                user=request.user,
                image=original_image.image,  # 동일한 이미지 파일 참조
                input_image=original_image.input_image,
                seed1=getattr(original_image, 'seed1', 1),      # 웹 공개
                seed2=getattr(original_image, 'seed2', 2),      # 웹 공개
                content=getattr(original_image, 'content', 0.5), # 웹 공개
                style=getattr(original_image, 'style', 0.5),     # 웹 공개
                c0=getattr(original_image, 'c0', 0.0),          # 웹 공개
                c1=getattr(original_image, 'c1', 0.0),          # 웹 공개
                c6=getattr(original_image, 'c6', 0.0),          # 웹 공개
                original_creator=original_image.user            # 원작자 정보 저장
            )
            
            # 내 컬렉션에 추가
            collection_item = CollectionItem.objects.create(
                collection=collection,
                image=copied_image,
                order=collection.items.count()
            )
            
            serializer = CollectionItemSerializer(collection_item, context={'request': request})
            return Response(serializer.data, status=status.HTTP_201_CREATED)
            
        except GeneratedImage.DoesNotExist:
            return Response({'error': 'Image not found'}, status=status.HTTP_404_NOT_FOUND)
        except ImageCollection.DoesNotExist:
            return Response({'error': 'Collection not found'}, status=status.HTTP_404_NOT_FOUND)

@method_decorator(csrf_exempt, name='dispatch')
class GeneratedImageDetailView(APIView):
    """개별 생성된 이미지 조회/삭제 API"""
    permission_classes = [IsAuthenticated]
    
    def get_object(self, pk, user):
        try:
            return GeneratedImage.objects.get(pk=pk, user=user)
        except GeneratedImage.DoesNotExist:
            return None
    
    def get(self, request, pk):
        image = self.get_object(pk, request.user)
        if not image:
            return Response({'error': 'Image not found'}, status=status.HTTP_404_NOT_FOUND)
        
        serializer = GeneratedImageSerializer(image, context={'request': request})
        return Response(serializer.data)
    
    def delete(self, request, pk):
        image = self.get_object(pk, request.user)
        if not image:
            return Response({'error': 'Image not found'}, status=status.HTTP_404_NOT_FOUND)
        
        # 관련된 CollectionItem들도 함께 삭제
        CollectionItem.objects.filter(image=image).delete()
        
        # 이미지 파일과 함께 삭제
        image.delete()
        
        return Response(status=status.HTTP_204_NO_CONTENT)

@method_decorator(csrf_exempt, name='dispatch')
class CollectionItemDetailView(APIView):
    """컬렉션 아이템 삭제 API"""
    permission_classes = [IsAuthenticated]
    
    def get_object(self, pk, user):
        try:
            return CollectionItem.objects.get(pk=pk, collection__user=user)
        except CollectionItem.DoesNotExist:
            return None
    
    def delete(self, request, pk):
        collection_item = self.get_object(pk, request.user)
        if not collection_item:
            return Response({'error': 'Collection item not found'}, status=status.HTTP_404_NOT_FOUND)
        
        # CollectionItem 삭제 (이미지는 삭제하지 않음)
        collection_item.delete()
        
        return Response(status=status.HTTP_204_NO_CONTENT)

@method_decorator(csrf_exempt, name='dispatch')
class SaveAIGeneratedImageToCollectionView(APIView):
    """AI 생성 이미지를 컬렉션에 저장하는 API"""
    permission_classes = [IsAuthenticated]
    parser_classes = [MultiPartParser, FormParser]
    
    def post(self, request):
        try:
            print(f"[DEBUG] SaveAIGeneratedImageToCollectionView - 요청 받음")
            print(f"[DEBUG] 사용자: {request.user}")
            print(f"[DEBUG] 요청 데이터: {request.data}")
            print(f"[DEBUG] 파일 데이터: {list(request.FILES.keys())}")
            
            if 'image' not in request.FILES:
                print(f"[ERROR] 이미지 파일이 없음")
                return Response({'error': '이미지 파일이 필요합니다'}, status=status.HTTP_400_BAD_REQUEST)
            
            image_file = request.FILES['image']
            print(f"[DEBUG] 이미지 파일: {image_file.name}, 크기: {image_file.size}, 타입: {image_file.content_type}")
            
            collection_name = request.data.get('collection_name', f'AI생성_{time.strftime("%Y-%m-%d")}')
            print(f"[DEBUG] 컬렉션 이름: {collection_name}")
            
            # AI 생성 파라미터 가져오기
            seed1 = float(request.data.get('seed1', 1))
            seed2 = float(request.data.get('seed2', 2))
            content = float(request.data.get('content', 0.5))
            style = float(request.data.get('style', 0.5))
            c0 = float(request.data.get('c0', 0.0))
            c1 = float(request.data.get('c1', 0.0))
            c6 = float(request.data.get('c6', 0.0))
            
            print(f"[DEBUG] GeneratedImage 생성 시작")
            generated_image = GeneratedImage.objects.create(
                user=request.user,
                image=image_file,
                image_type='ai_generated',  # AI 생성 이미지로 표시
                seed1=seed1,
                seed2=seed2,
                content=content,
                style=style,
                c0=c0,
                c1=c1,
                c6=c6
            )
            print(f"[DEBUG] GeneratedImage 생성 완료: ID {generated_image.id}")
            
            print(f"[DEBUG] 컬렉션 찾기/생성 시작")
            collection, created = ImageCollection.objects.get_or_create(
                name=collection_name,
                user=request.user,
                defaults={
                    'is_public': False
                }
            )
            print(f"[DEBUG] 컬렉션 처리 완료: ID {collection.id}, 새로 생성: {created}")
            
            print(f"[DEBUG] CollectionItem 생성 시작")
            collection_item = CollectionItem.objects.create(
                collection=collection,
                image=generated_image,
                order=collection.items.count()
            )
            print(f"[DEBUG] CollectionItem 생성 완료: ID {collection_item.id}")
            
            response_data = {
                'message': 'AI 생성 이미지가 성공적으로 저장되었습니다',
                'collection_id': collection.id,
                'collection_name': collection.name,
                'image_id': generated_image.id,
                'created_new_collection': created
            }
            
            print(f"[DEBUG] 응답 데이터: {response_data}")
            return Response(response_data, status=status.HTTP_201_CREATED)
            
        except Exception as e:
            print(f"[ERROR] 저장 중 오류: {str(e)}")
            import traceback
            traceback.print_exc()
            return Response({'error': f'저장 중 오류가 발생했습니다: {str(e)}'}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)
