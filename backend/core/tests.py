from django.contrib.auth import get_user_model
from django.core.files.uploadedfile import SimpleUploadedFile
from django.urls import reverse
from rest_framework import status
from rest_framework.test import APITestCase

from .models import Document, DocumentShare

User = get_user_model()


class DocsAppAPITests(APITestCase):
    def setUp(self):
        self.shreyansh = User.objects.create_user(
            username="shreyansh@demo.com",
            email="shreyansh@demo.com",
            password="demo1234",
            first_name="Shreyansh",
        )
        self.arihant = User.objects.create_user(
            username="arihant@demo.com",
            email="arihant@demo.com",
            password="demo1234",
            first_name="Arihant",
        )
        self.doc = Document.objects.create(
            title="Private Spec",
            content="<p>Initial content</p>",
            owner=self.shreyansh,
        )

    def authenticate(self, user):
        self.client.force_authenticate(user=user)

    # 1. Auth & Unauthenticated Guard
    def test_unauthenticated_access_is_blocked(self):
        res = self.client.get(reverse("doc-list-create"))
        self.assertEqual(res.status_code, status.HTTP_401_UNAUTHORIZED)

    def test_login_and_me_endpoint(self):
        res = self.client.post(
            reverse("auth-login"),
            {"email": "shreyansh@demo.com", "password": "demo1234"},
            format="json",
        )
        self.assertEqual(res.status_code, status.HTTP_200_OK)
        self.assertIn("access", res.data)
        self.assertIn("refresh", res.data)

        self.client.credentials(HTTP_AUTHORIZATION=f"Bearer {res.data['access']}")
        me_res = self.client.get(reverse("auth-me"))
        self.assertEqual(me_res.status_code, status.HTTP_200_OK)
        self.assertEqual(me_res.data["email"], "shreyansh@demo.com")

    # 2. Access Control & Sharing Boundaries
    def test_non_shared_user_cannot_access_or_edit_document(self):
        self.authenticate(self.arihant)
        url = reverse("doc-detail", args=[self.doc.id])

        self.assertEqual(self.client.get(url).status_code, status.HTTP_403_FORBIDDEN)
        self.assertEqual(
            self.client.patch(url, {"title": "Hacked"}, format="json").status_code,
            status.HTTP_403_FORBIDDEN,
        )
        self.assertEqual(self.client.delete(url).status_code, status.HTTP_403_FORBIDDEN)

    def test_viewer_can_read_but_cannot_edit_or_delete(self):
        DocumentShare.objects.create(
            document=self.doc, user=self.arihant, role=DocumentShare.ROLE_VIEWER
        )
        self.authenticate(self.arihant)
        url = reverse("doc-detail", args=[self.doc.id])

        get_res = self.client.get(url)
        self.assertEqual(get_res.status_code, status.HTTP_200_OK)
        self.assertEqual(get_res.data["role"], "viewer")

        patch_res = self.client.patch(url, {"title": "Viewer Edit"}, format="json")
        self.assertEqual(patch_res.status_code, status.HTTP_403_FORBIDDEN)

        del_res = self.client.delete(url)
        self.assertEqual(del_res.status_code, status.HTTP_403_FORBIDDEN)

    def test_editor_can_edit_but_cannot_delete_or_share(self):
        DocumentShare.objects.create(
            document=self.doc, user=self.arihant, role=DocumentShare.ROLE_EDITOR
        )
        self.authenticate(self.arihant)
        url = reverse("doc-detail", args=[self.doc.id])

        patch_res = self.client.patch(
            url, {"title": "Updated by Editor"}, format="json"
        )
        self.assertEqual(patch_res.status_code, status.HTTP_200_OK)
        self.assertEqual(patch_res.data["title"], "Updated by Editor")

        # Cannot delete
        self.assertEqual(self.client.delete(url).status_code, status.HTTP_403_FORBIDDEN)

        # Cannot share with others
        share_url = reverse("doc-share-create", args=[self.doc.id])
        share_res = self.client.post(
            share_url,
            {"email": "shreyansh@demo.com", "role": "viewer"},
            format="json",
        )
        self.assertEqual(share_res.status_code, status.HTTP_403_FORBIDDEN)

    def test_owner_can_share_and_revoke_access(self):
        self.authenticate(self.shreyansh)
        share_url = reverse("doc-share-create", args=[self.doc.id])

        res = self.client.post(
            share_url,
            {"email": "arihant@demo.com", "role": "editor"},
            format="json",
        )
        self.assertEqual(res.status_code, status.HTTP_201_CREATED)
        share_id = res.data["id"]

        # Revoke
        revoke_url = reverse("doc-share-delete", args=[self.doc.id, share_id])
        del_res = self.client.delete(revoke_url)
        self.assertEqual(del_res.status_code, status.HTTP_204_NO_CONTENT)

        # Arihant loses access
        self.authenticate(self.arihant)
        self.assertEqual(
            self.client.get(reverse("doc-detail", args=[self.doc.id])).status_code,
            status.HTTP_403_FORBIDDEN,
        )

    # 3. HTML Sanitization (XSS stripped, Tiptap font styles preserved)
    def test_html_sanitization_strips_xss_and_keeps_font_styles(self):
        self.authenticate(self.shreyansh)
        url = reverse("doc-detail", args=[self.doc.id])
        payload = (
            '<p><span style="font-family: Georgia; font-size: 24px;">Safe</span>'
            "<script>alert('xss')</script></p>"
        )

        res = self.client.patch(url, {"content": payload}, format="json")
        self.assertEqual(res.status_code, status.HTTP_200_OK)
        self.assertIn("font-family: Georgia", res.data["content"])
        self.assertIn("font-size: 24px", res.data["content"])
        self.assertNotIn("<script>", res.data["content"])

    # 4. File Upload Validation & Conversion
    def test_markdown_upload_succeeds_and_invalid_extension_fails(self):
        self.authenticate(self.shreyansh)
        upload_url = reverse("doc-upload")

        md_file = SimpleUploadedFile(
            "notes.md", b"# Heading\n\n**Bold text**", content_type="text/markdown"
        )
        res = self.client.post(upload_url, {"file": md_file}, format="multipart")
        self.assertEqual(res.status_code, status.HTTP_201_CREATED)
        self.assertEqual(res.data["title"], "notes")
        self.assertIn("<h1>Heading</h1>", res.data["content"])
        self.assertIn("<strong>Bold text</strong>", res.data["content"])

        bad_file = SimpleUploadedFile(
            "malware.exe", b"binary", content_type="application/octet-stream"
        )
        bad_res = self.client.post(upload_url, {"file": bad_file}, format="multipart")
        self.assertEqual(bad_res.status_code, status.HTTP_400_BAD_REQUEST)
