from django.db import models
from accounts.models import User

class Palette(models.Model):
    id = models.AutoField(primary_key=True)
    user = models.ForeignKey(User, on_delete=models.CASCADE, null=True, blank=True)  # 익명 사용자 허용
    color1 = models.CharField(max_length=7)
    color2 = models.CharField(max_length=7)
    color3 = models.CharField(max_length=7)
    color4 = models.CharField(max_length=7)
    like_count = models.IntegerField(default=0)
    like = models.ManyToManyField(User,related_name='likes',through='PaletteLike')
    created = models.DateTimeField(auto_now_add=True)
    updated = models.DateTimeField(auto_now=True)

class PaletteLike(models.Model):
    palette = models.ForeignKey(Palette, on_delete=models.CASCADE,related_name='palettelike')
    user = models.ForeignKey(User, on_delete=models.CASCADE)
    likes = models.IntegerField(default=0)

    class Meta:
        unique_together = ('palette', 'user')

class PaletteCollection(models.Model):
    palette = models.ForeignKey(Palette, on_delete=models.CASCADE)
    user = models.ForeignKey(User, on_delete=models.CASCADE)
    created = models.DateTimeField(auto_now_add=True)

    class Meta:
        unique_together = ('palette', 'user')
