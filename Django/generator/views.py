# generator/views.py
import sys
import os
import json
from io import BytesIO
import base64

sys.path.append(os.path.abspath(os.path.join(os.path.dirname(__file__), "../../ClothingGAN")))

from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.parsers import JSONParser, MultiPartParser, FormParser
from rest_framework.permissions import IsAuthenticated
from rest_framework import status
from django.http import FileResponse
from django.core.files.base import ContentFile
from django.views.decorators.csrf import csrf_exempt
from django.utils.decorators import method_decorator

from clothing import generate_image
from .models import GeneratedImage, ImageCollection, CollectionItem
from .serializers import (
    GeneratedImageSerializer, 
    ImageCollectionSerializer, 
    ImageCollectionCreateSerializer,
    CollectionItemSerializer
)

@method_decorator(csrf_exempt, name='dispatch')
class GenerateImageView(APIView):
    permission_classes = [IsAuthenticated]
    parser_classes = [JSONParser]

    def post(self, request):
        data = request.data
        # 웹에 공개된 파라미터들만 받기 (5-6개)
        web_seed1 = int(data.get("seed1", 0))
        web_seed2 = int(data.get("seed2", 0))
        web_content = float(data.get("content", 0.5))  # Structure
        web_style = float(data.get("style", 0.5))      # Style
        web_c0 = float(data.get("c0", 0.0))            # Sleeve & Size
        web_c1 = float(data.get("c1", 0.0))            # Dress - Jacket
        web_c6 = float(data.get("c6", 0.0))            # Less Cleavage
        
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

        # 모델 함수 호출 (공개 파라미터 + 기본값들)
        input_im, output_im = generate_image(
            web_seed1, web_seed2, web_content, web_style, 
            truncation, *c_vals, start_layer, end_layer
        )
        
        def pil_to_base64(pil_img):
            buffer = BytesIO()
            pil_img.save(buffer, format="PNG")
            return base64.b64encode(buffer.getvalue()).decode()

        # 자동 저장 옵션이 있는 경우 DB에 저장
        if data.get("save_to_collection", False):
            # 이미지를 파일로 저장
            output_buffer = BytesIO()
            output_im.save(output_buffer, format='PNG')
            output_file = ContentFile(output_buffer.getvalue(), f"generated_{web_seed1}_{web_seed2}.png")
            
            input_buffer = BytesIO()
            input_im.save(input_buffer, format='PNG')
            input_file = ContentFile(input_buffer.getvalue(), f"input_{web_seed1}_{web_seed2}.png")
            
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

            return Response({
                "input_image": pil_to_base64(input_im),
                "output_image": pil_to_base64(output_im),
                "saved_image_id": generated_img.id
            })

        return Response({
            "input_image": pil_to_base64(input_im),
            "output_image": pil_to_base64(output_im)
        })

@method_decorator(csrf_exempt, name='dispatch')
class ImageCollectionListCreateView(APIView):
    permission_classes = [IsAuthenticated]
    
    def get(self, request):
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
class MyGeneratedImagesView(APIView):
    permission_classes = [IsAuthenticated]
    
    def get(self, request):
        images = GeneratedImage.objects.filter(user=request.user).order_by('-created_at')
        serializer = GeneratedImageSerializer(images, many=True, context={'request': request})
        return Response(serializer.data)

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
