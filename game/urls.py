from django.urls import path, reverse_lazy
from django.contrib.auth.views import LoginView, LogoutView
from . import views
from .forms import LoginForm

urlpatterns = [
    path('', views.home, name='home'),
    path('lobby/', views.lobby, name='lobby'),
    path('friends/', views.friends, name='friends'),
    path('play/', views.play, name='play'),
    path('profile/', views.profile, name='profile'),
    path('api/result/', views.save_result, name='save_result'),
    path('api/google-login/', views.google_login, name='google_login'),
    path('signup/', views.signup, name='signup'),
    path('login/', LoginView.as_view(template_name='auth.html', authentication_form=LoginForm, extra_context={
        'title': 'Welcome back', 'btn': 'Log in', 'alt': 'New to Ludo Royale?',
        'alt_url': 'signup', 'alt_text': 'Create an account'}), name='login'),
    path('logout/', LogoutView.as_view(), name='logout'),
]
