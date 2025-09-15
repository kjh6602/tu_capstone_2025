# generator/urls.py
from django.urls import path
from .views import (
    GenerateImageView, 
    ImageCollectionListCreateView,
    ImageCollectionDetailView,
    AddImageToCollectionView,
    AddUploadImageToCollectionView,
    CheckImageInCollectionView,
    CheckUploadImageInCollectionView,
    MyGeneratedImagesView,
    MyClothingCollectionsView,
    PublicGeneratedImagesView,
    SaveImageToMyCollectionView,
    SaveColorChangedImageToCollectionView,
    SaveAIGeneratedImageToCollectionView,
    GeneratedImageDetailView,
    CollectionItemDetailView
)

urlpatterns = [
    path("generate/", GenerateImageView.as_view(), name="generate_image"),
    path("collections/", ImageCollectionListCreateView.as_view(), name="collections"),
    path("collections/<int:pk>/", ImageCollectionDetailView.as_view(), name="collection_detail"),
    path("collections/add-image/", AddImageToCollectionView.as_view(), name="add_image_to_collection"),
    path("collections/add-upload-image/", AddUploadImageToCollectionView.as_view(), name="add_upload_image_to_collection"),
    path("collections/check-image/", CheckImageInCollectionView.as_view(), name="check_image_in_collection"),
    path("collections/check-upload-image/", CheckUploadImageInCollectionView.as_view(), name="check_upload_image_in_collection"),
    path("collections/save-color-changed/", SaveColorChangedImageToCollectionView.as_view(), name="save_color_changed_image"),
    path("collections/save-ai-generated/", SaveAIGeneratedImageToCollectionView.as_view(), name="save_ai_generated_image"),
    path("my-images/", MyGeneratedImagesView.as_view(), name="my_generated_images"),
    path("my-clothing-collections/", MyClothingCollectionsView.as_view(), name="my_clothing_collections"),
    path("public-images/", PublicGeneratedImagesView.as_view(), name="public_generated_images"),
    path("save-image/", SaveImageToMyCollectionView.as_view(), name="save_image_to_collection"),
    path("images/<int:pk>/", GeneratedImageDetailView.as_view(), name="generated_image_detail"),
    path("collection-items/<int:pk>/", CollectionItemDetailView.as_view(), name="collection_item_detail"),
]
