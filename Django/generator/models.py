from django.db import models
from django.conf import settings
import json

class GeneratedImage(models.Model):
    """생성된 이미지를 저장하는 모델"""
    user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE)
    original_creator = models.ForeignKey(
        settings.AUTH_USER_MODEL, 
        on_delete=models.SET_NULL, 
        null=True, 
        blank=True, 
        related_name='created_images',
        help_text="Original creator of this image (for saved images from other users)"
    )
    image = models.ImageField(upload_to='generated_images/')
    input_image = models.ImageField(upload_to='generated_images/inputs/', null=True, blank=True)
    
    # 웹에 공개된 파라미터들만 저장 (5-6개)
    seed1 = models.IntegerField(default=0, help_text='Random seed 1')
    seed2 = models.IntegerField(default=0, help_text='Random seed 2')
    content = models.FloatField(default=0.5, help_text='Structure')
    style = models.FloatField(default=0.5, help_text='Style')
    c0 = models.FloatField(default=0.0, help_text='Sleeve & Size')
    c1 = models.FloatField(default=0.0, help_text='Dress - Jacket')
    c6 = models.FloatField(default=0.0, help_text='Less Cleavage')
    
    created_at = models.DateTimeField(auto_now_add=True)
    
    def __str__(self):
        return f"{self.user.username} - {self.created_at.strftime('%Y-%m-%d %H:%M')}"
    
class ImageCollection(models.Model):
    """사용자별 이미지 컬렉션"""
    user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE)
    name = models.CharField(max_length=100)
    description = models.TextField(blank=True)
    is_public = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    class Meta:
        ordering = ['-updated_at']
    
    def __str__(self):
        return f"{self.user.username} - {self.name}"

class CollectionItem(models.Model):
    """컬렉션과 이미지 연결"""
    collection = models.ForeignKey(ImageCollection, related_name='items', on_delete=models.CASCADE)
    image = models.ForeignKey(GeneratedImage, on_delete=models.CASCADE)
    order = models.PositiveIntegerField(default=0)
    added_at = models.DateTimeField(auto_now_add=True)
    
    class Meta:
        ordering = ['order', 'added_at']
        unique_together = ['collection', 'image']
    
    def __str__(self):
        return f"{self.collection.name} - {self.image.id}"
