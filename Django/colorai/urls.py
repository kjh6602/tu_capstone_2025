from django.urls import path
from .views import PaletteExtractAPIView, PaletteChangeAPIView

urlpatterns = [
    path('api/palette/', PaletteExtractAPIView.as_view()),
    path('api/transfer/', PaletteChangeAPIView.as_view()),
] 