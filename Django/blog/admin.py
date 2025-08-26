from django.contrib import admin
from .models import Post, PostImage, Comment

# Register your models here.

@admin.register(Post)
class PostAdmin(admin.ModelAdmin):
    list_display = ['title', 'author', 'created_at', 'likes_count_display', 'view_count']
    list_filter = ['created_at', 'author']
    search_fields = ['title', 'content', 'author__username']
    readonly_fields = ['view_count', 'created_at', 'updated_at']
    
    def likes_count_display(self, obj):
        return obj.likes.count()
    likes_count_display.short_description = '좋아요 수'

admin.site.register(PostImage)
admin.site.register(Comment)
