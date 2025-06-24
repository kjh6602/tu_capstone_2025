from django.urls import path
from .views import PaletteExtractAPIView, PaletteChangeAPIView, ImageCollectionAPIView, ImagePaletteExtractAPIView

urlpatterns = [
    path('api/palette/', PaletteExtractAPIView.as_view()),
    path('api/transfer/', PaletteChangeAPIView.as_view()),
    path('api/image-collections/', ImageCollectionAPIView.as_view()),
    path('api/image-palette/', ImagePaletteExtractAPIView.as_view()),
] 