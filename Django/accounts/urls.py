from django.urls import path
from .views import SignupView, CheckEmailView, UserMeView

urlpatterns = [

    path('api/signup/', SignupView.as_view(), name='signup'),
    path('emailcheck/', CheckEmailView.as_view(), name='check_email'),
    path('me/',UserMeView.as_view(), name='my_page'),

]
