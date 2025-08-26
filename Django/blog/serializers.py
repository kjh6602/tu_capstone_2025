from rest_framework import serializers
from .models import Post, PostImage, Comment
from rest_framework import generics, permissions
from generator.models import GeneratedImage
from generator.serializers import GeneratedImageSerializer


class PostImageSerializer(serializers.ModelSerializer):
    image_url = serializers.SerializerMethodField()

    class Meta:
        model = PostImage
        fields = ["id", "image_url"]

    def get_image_url(self, obj):
        if hasattr(obj, 'image') and obj.image:
            url = self.context["request"].build_absolute_uri(obj.image.url)
            print(f"PostImage URL 생성: {obj.image.url} -> {url}")
            return url
        else:
            print(f"PostImage에 이미지가 없습니다: {obj}")
            return None


class CommentSerializer(serializers.ModelSerializer):
    author = serializers.SerializerMethodField()

    class Meta:
        model = Comment
        fields = ["id", "content", "created_at", "updated_at", "author"]

    def get_author(self, obj):
        author_data = {
            "id": obj.author.id, 
            "username": obj.author.username,
            "nickname": obj.author.nickname
        }
        
        # 프로필 이미지 정보 추가
        if obj.author.avatar:
            request = self.context.get('request')
            if request:
                author_data["avatar"] = request.build_absolute_uri(obj.author.avatar.url)
            else:
                author_data["avatar"] = obj.author.avatar.url
        else:
            author_data["avatar"] = None
            
        return author_data




class PostSerializer(serializers.ModelSerializer):
    images = PostImageSerializer(many=True, read_only=True)
    comments = CommentSerializer(many=True, read_only=True)
    attached_images = serializers.SerializerMethodField()
    author = serializers.SerializerMethodField()
    likes_count = serializers.SerializerMethodField() 
    current_user_liked = serializers.SerializerMethodField()

    class Meta:
        model = Post
        fields = [
            "id",
            "title",
            "content",
            "images",
            "attached_images",
            "created_at",
            "updated_at",
            "author",
            "comments",
            "likes_count",
            "current_user_liked",
            "view_count",
        ]

    def get_attached_images(self, obj):
        if obj.attached_images.exists():
            return GeneratedImageSerializer(
                obj.attached_images.all(), 
                many=True, 
                context=self.context
            ).data
        return []

    def get_author(self, obj):
        if obj.author:
            author_data = {
                "id": obj.author.id, 
                "username": obj.author.username,
                "nickname": obj.author.nickname
            }
            
            # 프로필 이미지 정보 추가
            if obj.author.avatar:
                request = self.context.get('request')
                if request:
                    author_data["avatar"] = request.build_absolute_uri(obj.author.avatar.url)
                else:
                    author_data["avatar"] = obj.author.avatar.url
            else:
                author_data["avatar"] = None
                
            return author_data
        return None

    def get_likes_count(self, obj):
        return obj.likes.count()

    def get_current_user_liked(self, obj):
        request = self.context.get("request")
        if request and request.user.is_authenticated:
            return obj.likes.filter(id=request.user.id).exists()
        return False

class PostCreateSerializer(serializers.ModelSerializer):
    attached_image_ids = serializers.ListField(
        child=serializers.IntegerField(), 
        write_only=True, 
        required=False, 
        allow_empty=True
    )

    class Meta:
        model = Post
        fields = ["id", "title", "content", "attached_image_ids", "created_at", "author"]
        read_only_fields = ["id", "created_at", "author"]

    def create(self, validated_data):
        attached_image_ids = validated_data.pop('attached_image_ids', [])
        user = self.context['request'].user
        
        post = Post.objects.create(
            author=user,
            title=validated_data['title'],
            content=validated_data['content']
        )
        
        # 첨부된 이미지들을 연결
        if attached_image_ids:
            # 사용자 본인의 이미지인지 확인
            valid_images = GeneratedImage.objects.filter(
                id__in=attached_image_ids,
                user=user
            )
            post.attached_images.set(valid_images)
        
        return post

    def to_representation(self, instance):
        # 생성 후 PostSerializer를 사용하여 상세 정보 반환
        return PostSerializer(instance, context=self.context).data

