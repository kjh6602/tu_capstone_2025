# generator/views.py
import sys
import os

sys.path.append(os.path.abspath(os.path.join(os.path.dirname(__file__), "../../ClothingGAN")))
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.parsers import JSONParser
from django.http import FileResponse
from io import BytesIO
from rest_framework.permissions import AllowAny
from clothing import generate_image  # 경로는 실제 위치에 맞게 수정
from django.views.decorators.csrf import csrf_exempt
from django.utils.decorators import method_decorator
import base64

@method_decorator(csrf_exempt, name='dispatch')
class GenerateImageView(APIView):
    permission_classes = [AllowAny]  # 인증 없이 접근 가능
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

        return Response({
            "input_image": pil_to_base64(input_im),
            "output_image": pil_to_base64(output_im)
        })
