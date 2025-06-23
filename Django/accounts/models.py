from django.db import models

from django.contrib.auth.models import AbstractUser
from django.db import models

class User(AbstractUser):

    class Meta:
        db_table = 'User'
    nickname = models.CharField(max_length=100, blank=True)
    tell = models.CharField(max_length=100, blank=True,null = True)
    avatar = models.ImageField(upload_to='profile_images/', blank=True, null=True)
    followers = models.ManyToManyField(
        'self',
        symmetrical = False
        ,related_name='followings',
        blank=True)

    def __str__(self):
        return self.username

class UserHistory(models.Model):
    user = models.ForeignKey(User, on_delete=models.CASCADE)
    created_at = models.DateTimeField(auto_now_add=True)

