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
        seed1 = int(data.get("seed1", 0))
        seed2 = int(data.get("seed2", 0))
        content = float(data.get("content", 0.5))
        style = float(data.get("style", 0.5))
        truncation = float(data.get("truncation", 0.5))
        start_layer = int(data.get("start_layer", 0))
        end_layer = int(data.get("end_layer", 14))
        c_vals = [float(data.get(f"c{i}", 0)) for i in range(7)]

        # 기존 Gradio 모델 함수 사용
        input_im, output_im = generate_image(seed1, seed2, content, style, truncation, *c_vals, start_layer, end_layer)
        
        def pil_to_base64(pil_img):
            buffer = BytesIO()
            pil_img.save(buffer, format="PNG")
            return base64.b64encode(buffer.getvalue()).decode()

        # 자동 저장 옵션이 있는 경우 DB에 저장
        if data.get("save_to_collection", False):
            # 이미지를 파일로 저장
            output_buffer = BytesIO()
            output_im.save(output_buffer, format='PNG')
            output_file = ContentFile(output_buffer.getvalue(), f"generated_{seed1}_{seed2}.png")
            
            input_buffer = BytesIO()
            input_im.save(input_buffer, format='PNG')
            input_file = ContentFile(input_buffer.getvalue(), f"input_{seed1}_{seed2}.png")
            
            # DB에 저장
            generated_img = GeneratedImage.objects.create(
                user=request.user,
                image=output_file,
                input_image=input_file,
                seed1=seed1,
                seed2=seed2,
                content=content,
                style=style,
                truncation=truncation,
                start_layer=start_layer,
                end_layer=end_layer,
                c_values=json.dumps(c_vals)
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
            
            # 동일한 이미지의 복사본을 내 계정으로 생성
            copied_image = GeneratedImage.objects.create(
                user=request.user,
                image=original_image.image,  # 동일한 이미지 파일 참조
                input_image=original_image.input_image,
                seed1=original_image.seed1,
                seed2=original_image.seed2,
                content=original_image.content,
                style=original_image.style,
                truncation=original_image.truncation,
                start_layer=original_image.start_layer,
                end_layer=original_image.end_layer,
                c_values=original_image.c_values,
                original_creator=original_image.user  # 원작자 정보 저장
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
