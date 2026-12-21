from django.urls import path
from rest_framework_simplejwt.views import TokenRefreshView
from . import views

urlpatterns = [
    # Auth
    path("auth/register/", views.RegisterView.as_view(), name="auth-register"),
    path("auth/login/", views.LoginView.as_view(), name="auth-login"),
    path("auth/refresh/", TokenRefreshView.as_view(), name="auth-refresh"),
    path("auth/me/", views.MeView.as_view(), name="auth-me"),
    path("auth/logout/", views.LogoutView.as_view(), name="auth-logout"),
    # Documents
    path("docs/", views.DocumentListCreateView.as_view(), name="doc-list-create"),
    path("docs/upload/", views.DocumentUploadView.as_view(), name="doc-upload"),
    path("docs/<uuid:pk>/", views.DocumentDetailView.as_view(), name="doc-detail"),
    # Sharing
    path("docs/<uuid:pk>/shares/", views.DocumentShareCreateView.as_view(), name="doc-share-create"),
    path("docs/<uuid:pk>/shares/<int:share_id>/", views.DocumentShareDeleteView.as_view(), name="doc-share-delete"),
]