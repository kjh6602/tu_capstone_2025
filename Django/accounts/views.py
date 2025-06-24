from django.contrib.auth.models import update_last_login
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status
from rest_framework.permissions import AllowAny
from rest_framework import generics
from rest_framework.parsers import MultiPartParser, FormParser, JSONParser
from .serializers import SignupSerializer
from django.contrib.auth import get_user_model
from rest_framework.permissions import IsAuthenticated
from .serializers import UserSerializer
from rest_framework.generics import RetrieveUpdateAPIView

User = get_user_model()

class CheckUsernameView(APIView):

    def get(self, request):
        username = request.query_params.get("username")
        if not username:
            return Response(
                {"error": "ID를 입력해주세요.", "available": None},
                status=status.HTTP_400_BAD_REQUEST
            )
        exists = User.objects.filter(username=username).exists()
        return Response(
            {"available": not exists}, 
            status=status.HTTP_200_OK
        )

class CheckEmailView(APIView):
    permission_classes = [AllowAny]

    def get(self,request):
        email = request.query_params.get("email")
        if not email:
            return Response({"error":"이메일을 입력해주세요.", "available":None},
                            status=status.HTTP_400_BAD_REQUEST)
        exists = User.objects.filter(email=email).exists()
        return Response({"available": not exists}, status=status.HTTP_200_OK)


class SignupView(generics.CreateAPIView):
    permission_classes = [AllowAny]

    def post(self, request, *args, **kwargs):
        serializer_class = SignupSerializer(data=request.data)
        if serializer_class.is_valid():
            serializer_class.save()
            return Response({"message":"회원가입에 성공하였습니다."}, status=status.HTTP_201_CREATED)
        else:
            return Response(serializer_class.errors, status=status.HTTP_400_BAD_REQUEST)


class UserMeView(RetrieveUpdateAPIView):
    """
    GET /accounts/me/  →  현재 요청 중인 (로그인된) 사용자 정보 반환
    PATCH /accounts/me/ → 프로필 정보 수정 (파일 업로드 포함)
    """
    serializer_class = UserSerializer
    permission_classes = [IsAuthenticated]
    parser_classes = [MultiPartParser, FormParser, JSONParser]

    def get_object(self):
        # 요청을 보낸 user 인스턴스를 그대로 리턴
        return self.request.user
    
    def get_serializer_context(self):
        context = super().get_serializer_context()
        context['request'] = self.request
        return context