from django.db import models
from django.conf import settings
from django.urls import reverse

class Post(models.Model):
    author = models.ForeignKey(
        settings.AUTH_USER_MODEL, on_delete=models.CASCADE, null=True, blank=True
    )
    title = models.CharField(max_length=200)
    content = models.TextField()
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    likes = models.ManyToManyField(settings.AUTH_USER_MODEL, related_name="liked_posts", blank=True)
    view_count = models.PositiveIntegerField(default=0)  # 조회수 필드 추가
    
    # 생성된 이미지 첨부 관련 필드
    attached_images = models.ManyToManyField('generator.GeneratedImage', related_name="posts", blank=True)

    def __str__(self):
        return self.title

    def get_absolute_url(self):
        return reverse("post_detail", kwargs={"pk": self.pk})
    
    def increase_view_count(self, user=None, ip_address=None):
        """조회수 증가 메서드 (중복 방지)"""
        from django.core.cache import cache
        
        # 캐시 키 생성 (사용자별 또는 IP별)
        if user and user.is_authenticated:
            cache_key = f"viewed_post_{self.id}_user_{user.id}"
        elif ip_address:
            cache_key = f"viewed_post_{self.id}_ip_{ip_address}"
        else:
            # 인증되지 않은 사용자이고 IP도 없으면 그냥 증가
            self.view_count += 1
            self.save(update_fields=['view_count'])
            return
        
        # 10분 동안 같은 사용자/IP의 중복 조회 방지
        if not cache.get(cache_key):
            self.view_count += 1
            self.save(update_fields=['view_count'])
            # 10분(600초) 동안 캐시에 저장
            cache.set(cache_key, True, 600)


class PostImage(models.Model):
    post = models.ForeignKey(Post, related_name="images", on_delete=models.CASCADE)
    image = models.ImageField(upload_to="blog_images/")

    def __str__(self):
        return f"Image for {self.post.title}"


##
class Comment(models.Model):
    post = models.ForeignKey(Post, related_name="comments", on_delete=models.CASCADE)
    author = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE)
    content = models.TextField()
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    def __str__(self):
        return f"{self.author.username} - {self.content[:20]}"
