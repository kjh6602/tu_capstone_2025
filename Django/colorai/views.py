from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.parsers import MultiPartParser, FormParser
from django.core.files.storage import default_storage
from PIL import Image, ImageCms
import os
import json
from color_ai import color_palette, transfer, util
from generator.models import GeneratedImage, ImageCollection, CollectionItem
from rest_framework.permissions import IsAuthenticated

def rgb_to_lab_tuple(rgb):
    img = Image.new('RGB', (1, 1))
    img.putpixel((0, 0), tuple(rgb))
    lab_img = ImageCms.profileToProfile(
        img,
        ImageCms.createProfile('sRGB'),
        ImageCms.createProfile('LAB'),
        outputMode='LAB'
    )
    return lab_img.getpixel((0, 0))

class ImageCollectionAPIView(APIView):
    """사용자의 이미지 컬렉션을 조회하는 API"""
    permission_classes = [IsAuthenticated]
    
    def get(self, request):
        user = request.user
        collections = ImageCollection.objects.filter(user=user)
        
        collection_data = []
        for collection in collections:
            items = CollectionItem.objects.filter(collection=collection).select_related('image')
            
            collection_images = []
            for item in items:
                image_data = {
                    'id': item.image.id,
                    'image_url': request.build_absolute_uri(item.image.image.url),
                    'created_at': item.image.created_at,
                    'parameters': {
                        'seed1': item.image.seed1,
                        'seed2': item.image.seed2,
                        'content': item.image.content,
                        'style': item.image.style,
                        'c0': item.image.c0,
                        'c1': item.image.c1,
                        'c6': item.image.c6,
                    }
                }
                collection_images.append(image_data)
            
            collection_info = {
                'collection_id': collection.id,
                'name': collection.name,
                'description': collection.description,
                'images': collection_images
            }
            collection_data.append(collection_info)
        
        return Response(collection_data)

class ImagePaletteExtractAPIView(APIView):
    """선택된 이미지에서 색상 팔레트를 추출하는 API"""
    permission_classes = [IsAuthenticated]
    
    def post(self, request):
        image_id = request.data.get('image_id')
        k = int(request.data.get('k', 5))
        
        try:
            generated_image = GeneratedImage.objects.get(id=image_id)
            
            # 이미지 파일 경로 가져오기
            image_path = generated_image.image.path
            img = Image.open(image_path)
            
            # 색상 추출 로직
            img_lab = util.rgb2lab(img)
            colors = img_lab.getcolors(img_lab.width * img_lab.height)
            bins = {}
            for count, pixel in colors:
                bins[pixel] = count
            bins = color_palette.sample_bins(bins)
            means, means_weight = color_palette.k_means(bins, k=k, init_mean=True)
            
            palette = []
            for mean in means:
                lab_img = Image.new('LAB', (1,1))
                lab_img.putpixel((0,0), tuple([int(x) for x in mean]))
                rgb = util.lab2rgb(lab_img).getpixel((0,0))
                palette.append(rgb)
            
            # RGB를 HEX로 변환
            hex_palette = []
            for rgb in palette:
                hex_color = '#%02x%02x%02x' % (int(rgb[0]), int(rgb[1]), int(rgb[2]))
                hex_palette.append(hex_color)
            
            return Response({
                'palette': palette,
                'hex_palette': hex_palette,
                'image_info': {
                    'id': generated_image.id,
                    'image_url': request.build_absolute_uri(generated_image.image.url)
                }
            })
            
        except GeneratedImage.DoesNotExist:
            return Response({'error': '이미지를 찾을 수 없습니다.'}, status=404)
        except Exception as e:
            return Response({'error': str(e)}, status=500)

class PaletteExtractAPIView(APIView):
    parser_classes = [MultiPartParser, FormParser]
    def post(self, request):
        image = request.FILES['image']
        k = int(request.data.get('k', 5))
        path = default_storage.save('tmp/' + image.name, image)
        img = Image.open(default_storage.path(path))
        img_lab = util.rgb2lab(img)
        colors = img_lab.getcolors(img_lab.width * img_lab.height)
        bins = {}
        for count, pixel in colors:
            bins[pixel] = count
        bins = color_palette.sample_bins(bins)
        means, means_weight = color_palette.k_means(bins, k=k, init_mean=True)
        palette = []
        for mean in means:
            lab_img = Image.new('LAB', (1,1))
            lab_img.putpixel((0,0), tuple([int(x) for x in mean]))
            rgb = util.lab2rgb(lab_img).getpixel((0,0))
            palette.append(rgb)
        os.remove(default_storage.path(path))
        return Response({'palette': palette})

class PaletteChangeAPIView(APIView):
    parser_classes = [MultiPartParser, FormParser]
    def post(self, request):
        image = request.FILES['image']
        original_palette = json.loads(request.data.get('original_palette'))
        new_palette = json.loads(request.data.get('new_palette'))
        
        # 배경색 분리 옵션 (기본값: True - 개선된 기능 사용)
        use_background_separation = request.data.get('background_separation', 'true').lower() == 'true'
        grabcut_iterations = int(request.data.get('grabcut_iterations', 5))
        
        # RGB -> LAB 변환
        original_palette_lab = [rgb_to_lab_tuple(c) for c in original_palette]
        new_palette_lab = [rgb_to_lab_tuple(c) for c in new_palette]
        
        path = default_storage.save('tmp/' + image.name, image)
        img_rgb = Image.open(default_storage.path(path))  # 원본 RGB 이미지 보존
        img_lab = util.rgb2lab(img_rgb)
        
        sample_level = 16
        sample_colors = transfer.sample_RGB_color(sample_level)
        sample_weight_map = transfer.rbf_weights(original_palette_lab, sample_colors)
        
        # 개선된 색상 변경: 배경색 분리 적용
        if use_background_separation:
            result = transfer.img_color_transfer(
                img_lab, original_palette_lab, new_palette_lab, 
                sample_weight_map, sample_colors, sample_level,
                orig_rgb=img_rgb,  # 배경 마스크 생성용 원본 RGB 이미지
                grabcut_iters=grabcut_iterations
            )
        else:
            # 기존 방식 (배경색도 변경됨)
            result = transfer.img_color_transfer(
                img_lab, original_palette_lab, new_palette_lab, 
                sample_weight_map, sample_colors, sample_level
            )
        
        result_path = default_storage.path('tmp/result.png')
        result.save(result_path)
        
        with open(result_path, 'rb') as f:
            img_bytes = f.read()
        
        os.remove(default_storage.path(path))
        os.remove(result_path)
        
        from django.http import HttpResponse
        return HttpResponse(img_bytes, content_type='image/png')
