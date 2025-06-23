# generator/urls.py
from django.urls import path
from .views import (
    GenerateImageView, 
    ImageCollectionListCreateView,
    ImageCollectionDetailView,
    AddImageToCollectionView,
    MyGeneratedImagesView,
    MyClothingCollectionsView,
    PublicGeneratedImagesView,
    SaveImageToMyCollectionView
)

urlpatterns = [
    path("generate/", GenerateImageView.as_view(), name="generate_image"),
    path("collections/", ImageCollectionListCreateView.as_view(), name="collections"),
    path("collections/<int:pk>/", ImageCollectionDetailView.as_view(), name="collection_detail"),
    path("collections/add-image/", AddImageToCollectionView.as_view(), name="add_image_to_collection"),
    path("my-images/", MyGeneratedImagesView.as_view(), name="my_generated_images"),
    path("my-clothing-collections/", MyClothingCollectionsView.as_view(), name="my_clothing_collections"),
    path("public-images/", PublicGeneratedImagesView.as_view(), name="public_generated_images"),
    path("save-image/", SaveImageToMyCollectionView.as_view(), name="save_image_to_collection"),
]
