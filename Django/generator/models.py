from django.db import models
from django.conf import settings
import json

class GeneratedImage(models.Model):
    """생성된 이미지를 저장하는 모델"""
    
    IMAGE_TYPE_CHOICES = [
        ('ai_generated', 'AI 생성 이미지'),
        ('color_changed', '색상변경 이미지'),
    ]
    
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
    image_type = models.CharField(
        max_length=20, 
        choices=IMAGE_TYPE_CHOICES, 
        default='ai_generated',
        help_text="이미지 생성 방식"
    )
    
    # 웹에 공개된 파라미터들만 저장 (5-6개) - 디자이너 친화적
    seed1 = models.IntegerField(default=1, help_text='기본 스타일 A (1-999999)')
    seed2 = models.IntegerField(default=2, help_text='기본 스타일 B (1-999999)')
    content = models.FloatField(default=0.5, help_text='구조 블렌딩 (0.0-1.0)')
    style = models.FloatField(default=0.5, help_text='스타일 블렌딩 (0.0-1.0)')
    c0 = models.FloatField(default=0.0, help_text='소매 길이 & 핏 (-5.0 ~ 5.0, 안전 범위)')
    c1 = models.FloatField(default=0.0, help_text='의상 스타일 (-5.0 ~ 5.0, 안전 범위)')
    c6 = models.FloatField(default=0.0, help_text='네크라인 (-3.0 ~ 3.0, 안전 범위)')
    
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
    """컬렉션과 이미지 연결 (AI 생성 이미지 또는 일반 업로드 이미지)"""
    collection = models.ForeignKey(ImageCollection, related_name='items', on_delete=models.CASCADE)
    
    # AI 생성 이미지 (기존)
    image = models.ForeignKey(GeneratedImage, on_delete=models.CASCADE, null=True, blank=True)
    
    # 일반 업로드 이미지 (새로 추가)
    post_image = models.ForeignKey('blog.PostImage', on_delete=models.CASCADE, null=True, blank=True)
    
    order = models.PositiveIntegerField(default=0)
    added_at = models.DateTimeField(auto_now_add=True)
    
    class Meta:
        ordering = ['order', 'added_at']
        # image와 post_image 중 하나만 필수
        constraints = [
            models.CheckConstraint(
                check=models.Q(image__isnull=False) | models.Q(post_image__isnull=False),
                name='collection_item_has_image'
            ),
            models.CheckConstraint(
                check=~(models.Q(image__isnull=False) & models.Q(post_image__isnull=False)),
                name='collection_item_single_image'
            ),
        ]
    
    def __str__(self):
        if self.image:
            return f"{self.collection.name} - Generated #{self.image.id}"
        elif self.post_image:
            return f"{self.collection.name} - Upload #{self.post_image.id}"
        return f"{self.collection.name} - No Image"
    
    @property
    def get_image_url(self):
        """이미지 URL 반환 (AI 생성 또는 업로드)"""
        if self.image:
            return self.image.image.url
        elif self.post_image:
            return self.post_image.image.url
        return None
    
    @property
    def get_image_type(self):
        """이미지 타입 반환"""
        if self.image:
            return 'generated'
        elif self.post_image:
            return 'upload'
        return None
