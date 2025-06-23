from rest_framework import serializers
from .models import GeneratedImage, ImageCollection, CollectionItem
from django.contrib.auth import get_user_model

User = get_user_model()

class GeneratedImageSerializer(serializers.ModelSerializer):
    user = serializers.StringRelatedField(read_only=True)
    c_values_list = serializers.SerializerMethodField()
    
    class Meta:
        model = GeneratedImage
        fields = ['id', 'user', 'image', 'input_image', 'seed1', 'seed2', 'content', 
                 'style', 'truncation', 'start_layer', 'end_layer', 'c_values_list', 'created_at']
        read_only_fields = ['id', 'user', 'created_at']
    
    def get_c_values_list(self, obj):
        return obj.get_c_values_list()

class CollectionItemSerializer(serializers.ModelSerializer):
    image = GeneratedImageSerializer(read_only=True)
    
    class Meta:
        model = CollectionItem
        fields = ['id', 'image', 'order', 'added_at']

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