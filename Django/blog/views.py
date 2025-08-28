from django.urls import reverse_lazy
from django.views.generic import (
    ListView,
    DetailView,
    CreateView,
    UpdateView,
    DeleteView,
)
from django.contrib.auth.mixins import LoginRequiredMixin, UserPassesTestMixin
from .models import Post, PostImage, Comment
from .forms import PostForm, PostUpdateForm
from .serializers import PostSerializer, CommentSerializer, PostCreateSerializer
from rest_framework.permissions import (
    IsAuthenticatedOrReadOnly,
    IsAuthenticated,
    BasePermission,
)
from rest_framework_simplejwt.authentication import JWTAuthentication
from rest_framework import viewsets, permissions, generics
from django.http import JsonResponse
from django.shortcuts import render, redirect
from django.conf import settings
from django.db.models import Count
import os
from rest_framework.decorators import action
from rest_framework.response import Response

class IsOwnerOrReadOnly(BasePermission):
    def has_object_permission(self, request, view, obj):
        return request.method in permissions.SAFE_METHODS or obj.author == request.user


class PostList(ListView):
    model = Post
    ordering = "-pk"
    template_name = "blog/index.html"


class PostDetail(DetailView):
    model = Post
    template_name = "blog/single_post_page.html"
    context_object_name = "post"


class PostCreate(LoginRequiredMixin, CreateView):
    model = Post
    form_class = PostForm
    template_name = "blog/post_form.html"

    def form_valid(self, form):
        form.instance.author = self.request.user
        response = super().form_valid(form)
        return response

    def get_success_url(self):
        return reverse_lazy("post_detail", kwargs={"pk": self.object.pk})


class PostUpdate(UserPassesTestMixin, UpdateView):
    model = Post
    form_class = PostUpdateForm
    template_name = "blog/post_form.html"

    def test_func(self):
        post = self.get_object()
        return self.request.user == post.author

    def get_success_url(self):
        return reverse_lazy("post_detail", kwargs={"pk": self.object.pk})


class PostDelete(UserPassesTestMixin, DeleteView):
    model = Post
    template_name = "blog/post_confirm_delete.html"
    success_url = reverse_lazy("index")

    def test_func(self):
        post = self.get_object()
        return self.request.user == post.author

class PostViewSet(viewsets.ModelViewSet):
    queryset = Post.objects.all().order_by("-created_at")
    serializer_class = PostSerializer
    authentication_classes = [JWTAuthentication]
    permission_classes = [IsOwnerOrReadOnly] 

    def get_serializer_class(self):
        if self.action == 'create':
            return PostCreateSerializer
        return PostSerializer

    def retrieve(self, request, *args, **kwargs):
        """게시글 조회 시 조회수 증가"""
        instance = self.get_object()
        
        # 사용자 정보와 IP 주소를 포함한 조회수 증가
        user = request.user if request.user.is_authenticated else None
        ip_address = self.get_client_ip(request)
        instance.increase_view_count(user=user, ip_address=ip_address)
        
        serializer = self.get_serializer(instance)
        return Response(serializer.data)
    
    def get_client_ip(self, request):
        """클라이언트 IP 주소 가져오기"""
        x_forwarded_for = request.META.get('HTTP_X_FORWARDED_FOR')
        if x_forwarded_for:
            ip = x_forwarded_for.split(',')[0]
        else:
            ip = request.META.get('REMOTE_ADDR')
        return ip

    def perform_create(self, serializer):
        post = serializer.save(author=self.request.user)
        # 기존 이미지 업로드 기능은 유지
        print(f"업로드된 이미지 파일 개수: {len(self.request.FILES.getlist('images'))}")
        for i, image in enumerate(self.request.FILES.getlist("images")):
            post_image = PostImage.objects.create(post=post, image=image)
            print(f"PostImage {i+1} 생성: {post_image.image.url}")
        
        # 컬렉션 이미지 연결 (FormData로 전송된 경우)
        # request.data 타입에 따라 안전하게 처리
        attached_image_ids = []
        if hasattr(self.request.data, 'getlist'):
            # QueryDict인 경우 (FormData로 전송됨)
            attached_image_ids = self.request.data.getlist('attached_image_ids')
        elif isinstance(self.request.data, dict) and 'attached_image_ids' in self.request.data:
            # 일반 dict인 경우 (JSON으로 전송됨)
            ids_data = self.request.data.get('attached_image_ids', [])
            if isinstance(ids_data, list):
                attached_image_ids = ids_data
            else:
                attached_image_ids = [ids_data] if ids_data else []
        
        if attached_image_ids:
            try:
                # 문자열을 정수로 변환
                image_ids = [int(id_str) for id_str in attached_image_ids]
                print(f"첨부된 이미지 ID들: {image_ids}")
                
                # 사용자 본인의 이미지인지 확인하고 연결
                from generator.models import GeneratedImage
                valid_images = GeneratedImage.objects.filter(
                    id__in=image_ids,
                    user=self.request.user
                )
                post.attached_images.set(valid_images)
                print(f"컬렉션 이미지 {valid_images.count()}개가 게시글에 연결되었습니다.")
            except (ValueError, TypeError) as e:
                print(f"이미지 ID 변환 오류: {e}")

    def perform_update(self, serializer):
        post = serializer.save()
        if self.request.FILES:
            post.images.all().delete()
            for image in self.request.FILES.getlist("images"):
                PostImage.objects.create(post=post, image=image)

    def get_serializer_context(self):
        return {"request": self.request}

    # @action(detail=True, methods=["post"])
    @action(detail=True, methods=["post"], permission_classes=[IsAuthenticated])
    def like(self, request, pk=None):
        post = self.get_object()
        user = request.user

        if post.likes.filter(id=user.id).exists():
            post.likes.remove(user)
            liked = False
        else:
            post.likes.add(user)
            liked = True

        return Response({
            "liked": liked, 
            "likes_count": post.likes.count(),
            "status": liked,  # 하위 호환성을 위해 유지
            "count": post.likes.count()  # 하위 호환성을 위해 유지
        }, status=200)


class PostDetailView(generics.RetrieveUpdateDestroyAPIView):
    queryset = Post.objects.all().annotate(
        likes_count = Count("likes")
    )
    serializer_class = PostSerializer
    permission_classes = [IsOwnerOrReadOnly]
    
    def get_serializer_context(self):
        return {"request": self.request} 


def index(request):
    return render(request, "index.html")


def serve_react_frontend(request):
    react_build_path = os.path.join(settings.BASE_DIR, "react_build", "dist")
    index_file = os.path.join(react_build_path, "index.html")

    if os.path.exists(index_file):
        return render(request, "index.html")
    return JsonResponse({"error": "React build files not found"}, status=404)


def api_root(request):
    return redirect("http://localhost:5174/")


def post_list(request):
    posts = [
        {
            "id": 1,
            "title": "First Post",
            "content": "This is my first post!",
            "image": None,
        },
        {
            "id": 2,
            "title": "Second Post",
            "content": "This is another post!",
            "image": None,
        },
    ]
    return JsonResponse(posts, safe=False)

class CommentListCreateView(generics.ListCreateAPIView):
    serializer_class = CommentSerializer
    permission_classes = [IsAuthenticatedOrReadOnly]

    def get_queryset(self):
        return Comment.objects.filter(post_id=self.kwargs["post_id"]).order_by(
            "created_at"
        )

    def perform_create(self, serializer):
        serializer.save(author=self.request.user, post_id=self.kwargs["post_id"])

class CommentRetrieveUpdateDestroyView(generics.RetrieveUpdateDestroyAPIView):
    queryset = Comment.objects.all()
    serializer_class = CommentSerializer
    permission_classes = [IsOwnerOrReadOnly]

class MyPostsView(generics.ListAPIView):
    permission_classes = [permissions.IsAuthenticated]
    serializer_class = PostSerializer

    def get_queryset(self):
        # 내가 작성한 글만
        return Post.objects.filter(author=self.request.user).order_by("-created_at")
    
    def get_serializer_context(self):
        return {"request": self.request}


class MyLikedPostsView(generics.ListAPIView):
    permission_classes = [permissions.IsAuthenticated]
    serializer_class = PostSerializer

    def get_queryset(self):
        # 내가 좋아요 누른 글들
        return Post.objects.filter(likes=self.request.user).order_by("-created_at")
    
    def get_serializer_context(self):
        return {"request": self.request}
