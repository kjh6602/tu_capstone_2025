from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.parsers import MultiPartParser, FormParser
from django.core.files.storage import default_storage
from PIL import Image, ImageCms
import os
import json
from color_ai import color_palette, transfer, util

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
        # RGB -> LAB 변환
        original_palette_lab = [rgb_to_lab_tuple(c) for c in original_palette]
        new_palette_lab = [rgb_to_lab_tuple(c) for c in new_palette]
        path = default_storage.save('tmp/' + image.name, image)
        img = Image.open(default_storage.path(path))
        img_lab = util.rgb2lab(img)
        sample_level = 16
        sample_colors = transfer.sample_RGB_color(sample_level)
        sample_weight_map = transfer.rbf_weights(original_palette_lab, sample_colors)
        result = transfer.img_color_transfer(img_lab, original_palette_lab, new_palette_lab, sample_weight_map, sample_colors, sample_level)
        result_path = default_storage.path('tmp/result.png')
        result.save(result_path)
        with open(result_path, 'rb') as f:
            img_bytes = f.read()
        os.remove(default_storage.path(path))
        os.remove(result_path)
        from django.http import HttpResponse
        return HttpResponse(img_bytes, content_type='image/png')
