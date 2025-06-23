from rest_framework import serializers
from .models import GeneratedImage, ImageCollection, CollectionItem
from django.contrib.auth import get_user_model

User = get_user_model()

class GeneratedImageSerializer(serializers.ModelSerializer):
    user = serializers.StringRelatedField(read_only=True)
    original_creator = serializers.StringRelatedField(read_only=True)
    c_values_list = serializers.SerializerMethodField()
    image_url = serializers.SerializerMethodField()
    input_image_url = serializers.SerializerMethodField()
    
    class Meta:
        model = GeneratedImage
        fields = ['id', 'user', 'original_creator', 'image', 'input_image', 'image_url', 'input_image_url', 
                 'seed1', 'seed2', 'content', 'style', 'truncation', 'start_layer', 
                 'end_layer', 'c_values_list', 'created_at']
        read_only_fields = ['id', 'user', 'created_at']
    
    def get_c_values_list(self, obj):
        return obj.get_c_values_list()
    
    def get_image_url(self, obj):
        if obj.image:
            request = self.context.get('request')
            if request:
                return request.build_absolute_uri(obj.image.url)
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
    image = serializers.SerializerMethodField()
    
    class Meta:
        model = CollectionItem
        fields = ['id', 'image', 'order', 'added_at']
    
    def get_image(self, obj):
        if obj.image:
            return GeneratedImageSerializer(obj.image, context=self.context).data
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
        return obj.items.count()

class ImageCollectionCreateSerializer(serializers.ModelSerializer):
    class Meta:
        model = ImageCollection
        fields = ['name', 'description', 'is_public'] 