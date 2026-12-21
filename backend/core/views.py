import os
from django.shortcuts import get_object_or_404
from rest_framework import status
from rest_framework.parsers import MultiPartParser, FormParser
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView
from rest_framework_simplejwt.tokens import RefreshToken
from django.contrib.auth import get_user_model

from .models import Document

from .serializers import (
    LoginSerializer,
    RegisterSerializer,
    UserSerializer,
    DocumentDetailSerializer,
    DocumentListSerializer,
)

from .utils import convert_uploaded_file_to_html

User = get_user_model()
MAX_UPLOAD_BYTES = 5 * 1024 * 1024  # 5 MB

def get_user_doc_role(doc: Document, user) -> str | None:
    if doc.owner_id == user.id:
        return "owner"
    share = doc.shares.filter(user=user).first()
    return share.role if share else None

# ---------- AUTH VIEWS ----------

class RegisterView(APIView):
    permission_classes = [AllowAny]

    def post(self, request):
        serializer = RegisterSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        user = serializer.save()
        refresh = RefreshToken.for_user(user)
        return Response(
            {
                "user": UserSerializer(user).data,
                "access": str(refresh.access_token),
                "refresh": str(refresh),
            },
            status=status.HTTP_201_CREATED,
        )

class LoginView(APIView):
    permission_classes = [AllowAny]

    def post(self, request):
        serializer = LoginSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        return Response(serializer.validated_data, status=status.HTTP_200_OK)
    

class MeView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        return Response(UserSerializer(request.user).data)

class LogoutView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request):
        refresh_token = request.data.get("refresh")
        if refresh_token:
            try:
                token = RefreshToken(refresh_token)
                token.blacklist()
            except Exception:
                pass
        return Response({"detail": "Logged out."}, status=status.HTTP_200_OK)

# ---------- DOCUMENT VIEWS ----------

class DocumentListCreateView(APIView):
    def get(self, request):
        owned = Document.objects.filter(owner=request.user).select_related("owner")
        shared = (
            Document.objects.filter(shares__user=request.user)
            .select_related("owner")
            .prefetch_related("shares")
        )
        return Response(
            {
                "owned": DocumentListSerializer(
                    owned, many=True, context={"request": request}
                ).data,
                "shared": DocumentListSerializer(
                    shared, many=True, context={"request": request}
                ).data,
            }
        )

    def post(self, request):
        serializer = DocumentDetailSerializer(
            data=request.data, context={"request": request}
        )
        serializer.is_valid(raise_exception=True)
        doc = serializer.save(owner=request.user)
        return Response(
            DocumentDetailSerializer(doc, context={"request": request}).data,
            status=status.HTTP_201_CREATED,
        )

class DocumentUploadView(APIView):
    parser_classes = [MultiPartParser, FormParser]

    def post(self, request):
        uploaded = request.FILES.get("file")
        if not uploaded:
            return Response(
                {"detail": "No file provided."}, status=status.HTTP_400_BAD_REQUEST
            )
        if uploaded.size > MAX_UPLOAD_BYTES:
            return Response(
                {"detail": "File exceeds 5 MB limit."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        try:
            html_content = convert_uploaded_file_to_html(uploaded)
        except ValueError as exc:
            return Response({"detail": str(exc)}, status=status.HTTP_400_BAD_REQUEST)
        except Exception:
            return Response(
                {"detail": "Failed to parse file. Please check file integrity."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        title = os.path.splitext(uploaded.name)[0] or "Imported Document"
        doc = Document.objects.create(
            title=title[:255], content=html_content, owner=request.user
        )
        return Response(
            DocumentDetailSerializer(doc, context={"request": request}).data,
            status=status.HTTP_201_CREATED,
        )

class DocumentDetailView(APIView):
    def get(self, request, pk):
        doc = get_object_or_404(Document, pk=pk)
        role = get_user_doc_role(doc, request.user)
        if not role:
            return Response(
                {"detail": "You do not have access to this document."},
                status=status.HTTP_403_FORBIDDEN,
            )
        return Response(DocumentDetailSerializer(doc, context={"request": request}).data)

    def patch(self, request, pk):
        doc = get_object_or_404(Document, pk=pk)
        role = get_user_doc_role(doc, request.user)
        if role not in ("owner", "editor"):
            return Response(
                {"detail": "You do not have permission to edit this document."},
                status=status.HTTP_403_FORBIDDEN,
            )
        serializer = DocumentDetailSerializer(
            doc, data=request.data, partial=True, context={"request": request}
        )
        serializer.is_valid(raise_exception=True)
        serializer.save()
        return Response(serializer.data)

    def delete(self, request, pk):
        doc = get_object_or_404(Document, pk=pk)
        if doc.owner_id != request.user.id:
            return Response(
                {"detail": "Only the owner can delete this document."},
                status=status.HTTP_403_FORBIDDEN,
            )
        doc.delete()
        return Response(status=status.HTTP_204_NO_CONTENT)