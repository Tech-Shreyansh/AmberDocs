from django.contrib.auth import get_user_model
from django.core.management.base import BaseCommand
from core.models import Document, DocumentShare

User = get_user_model()


class Command(BaseCommand):
    help = "Seeds demo users (Shreyansh & Arihant) and sample documents."

    def handle(self, *args, **options):
        shreyansh, _ = User.objects.get_or_create(
            username="shreyansh@demo.com",
            defaults={"email": "shreyansh@demo.com", "first_name": "Shreyansh"},
        )
        shreyansh.set_password("demo1234")
        shreyansh.save()

        arihant, _ = User.objects.get_or_create(
            username="arihant@demo.com",
            defaults={"email": "arihant@demo.com", "first_name": "Arihant"},
        )
        arihant.set_password("demo1234")
        arihant.save()

        doc1, _ = Document.objects.get_or_create(
            owner=shreyansh,
            title="Q1 Product Roadmap",
            defaults={
                "content": (
                    "<h1>Q1 Product Roadmap</h1>"
                    "<p>Key priorities for the upcoming quarter:</p>"
                    "<ul><li><strong>Editor v1:</strong> Rich text, font controls, and autosave.</li>"
                    "<li><strong>Sharing:</strong> Role-based Editor and Viewer permissions.</li></ul>"
                )
            },
        )
        DocumentShare.objects.update_or_create(
            document=doc1, user=arihant, defaults={"role": DocumentShare.ROLE_EDITOR}
        )

        doc2, _ = Document.objects.get_or_create(
            owner=shreyansh,
            title="Architecture & Security Notes",
            defaults={
                "content": (
                    "<h2>Security Guidelines</h2>"
                    "<p>All incoming HTML is sanitized server-side using <em>Bleach</em> "
                    "with an explicit CSS allowlist for font-family and font-size.</p>"
                )
            },
        )
        DocumentShare.objects.update_or_create(
            document=doc2, user=arihant, defaults={"role": DocumentShare.ROLE_VIEWER}
        )

        Document.objects.get_or_create(
            owner=arihant,
            title="Arihant's Sprint Notes",
            defaults={
                "content": "<h2>Sprint 14</h2><p>Draft notes for the frontend release.</p>"
            },
        )

        self.stdout.write(
            self.style.SUCCESS(
                "Demo data seeded: shreyansh@demo.com & arihant@demo.com (password: demo1234)"
            )
        )
