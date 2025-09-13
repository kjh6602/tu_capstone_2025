from rest_framework import serializers
from .models import GeneratedImage, ImageCollection, CollectionItem
from django.contrib.auth import get_user_model
from blog.models import PostImage

User = get_user_model()

class PostImageSerializer(serializers.ModelSerializer):
    """일반 업로드 이미지 시리얼라이저"""
    image_url = serializers.SerializerMethodField()
    
    class Meta:
        model = PostImage
        fields = ['id', 'image', 'image_url']
    
    def get_image_url(self, obj):
        if obj.image:
            request = self.context.get('request')
            if request:
                return request.build_absolute_uri(obj.image.url)
            return obj.image.url
        return None

class GeneratedImageSerializer(serializers.ModelSerializer):
    user = serializers.StringRelatedField(read_only=True)
    original_creator = serializers.StringRelatedField(read_only=True)
    image_url = serializers.SerializerMethodField()
    input_image_url = serializers.SerializerMethodField()
    
    class Meta:
        model = GeneratedImage
        fields = ['id', 'user', 'original_creator', 'image', 'input_image', 'image_url', 'input_image_url', 
                 'image_type', 'seed1', 'seed2', 'content', 'style', 'c0', 'c1', 'c6', 'created_at']
        read_only_fields = ['id', 'user', 'created_at']

    
    def get_image_url(self, obj):
        if obj.image:
            request = self.context.get('request')
            if request:
                # 절대 URL 생성
                url = request.build_absolute_uri(obj.image.url)
                print(f"[DEBUG] GeneratedImage URL: {url}")
                return url
            return obj.image.url
        return None
    
    def get_input_image_url(self, obj):
        if obj.input_image:
            request = self.context.get('request')
            if request:
                return request.build_absolute_uri(obj.input_image.url)
            return obj.input_image.url
        return None

class CollectionItemSerializer(serializers.ModelSerializer):
    image_data = serializers.SerializerMethodField()
    image_type = serializers.SerializerMethodField()
    image_url = serializers.SerializerMethodField()
    
    class Meta:
        model = CollectionItem
        fields = ['id', 'image_data', 'image_type', 'image_url', 'order', 'added_at']
    
    def get_image_data(self, obj):
        """이미지 데이터 반환 (AI 생성 또는 업로드)"""
        if obj.image:
            return GeneratedImageSerializer(obj.image, context=self.context).data
        elif obj.post_image:
            return PostImageSerializer(obj.post_image, context=self.context).data
        return None
    
    def get_image_type(self, obj):
        """이미지 타입 반환"""
        return obj.get_image_type
    
    def get_image_url(self, obj):
        """이미지 URL 반환"""
        if obj.image and obj.image.image:
            request = self.context.get('request')
            if request:
                # 절대 URL 생성
                url = request.build_absolute_uri(obj.image.image.url)
                print(f"[DEBUG] CollectionItem image URL: {url}")
                return url
            return obj.image.image.url
        elif obj.post_image and obj.post_image.image:
            request = self.context.get('request')
            if request:
                # 절대 URL 생성
                url = request.build_absolute_uri(obj.post_image.image.url)
                print(f"[DEBUG] CollectionItem post_image URL: {url}")
                return url
            return obj.post_image.image.url
        return None

class ImageCollectionSerializer(serializers.ModelSerializer):
    user = serializers.StringRelatedField(read_only=True)
    items = CollectionItemSerializer(many=True, read_only=True)
    image_count = serializers.SerializerMethodField()
    
    class Meta:
        model = ImageCollection
        fields = ['id', 'user', 'name', 'description', 'is_public', 
                 'created_at', 'updated_at', 'items', 'image_count']
        read_only_fields = ['id', 'user', 'created_at', 'updated_at']
    
    def get_image_count(self, obj):
        count = obj.items.count()
        print(f"[DEBUG] ImageCollectionSerializer.get_image_count - 컬렉션 '{obj.name}' (ID: {obj.id}): {count}개")
        return count

class ImageCollectionCreateSerializer(serializers.ModelSerializer):
    class Meta:
        model = ImageCollection
        fields = ['name', 'is_public'] 