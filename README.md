# AmberDocs

AmberDocs is a lightweight, full-stack collaborative document editor built with **Next.js (App Router)**, **Django / Django REST Framework**, **Tiptap**, and **Neon Postgres**.

* **Live App:** https://amber-docs-tan.vercel.app/
* **Backend API:** https://amber-docs-backend.vercel.app/
* **Repository:** https://github.com/Tech-Shreyansh/AmberDocs

## Core Features

* **Rich-Text Editing:** Create, rename (up to 255 characters), edit, and delete documents with Bold, Italic, Underline, Headings, Font Family, Font Size, and Bulleted/Numbered Lists.
* **Debounced Autosave:** Automatic `1.2s` debounced `PATCH` persistence with server-side `bleach` HTML sanitization.
* **File Upload & Export:**
  * **Supported Upload Types:** `.txt` and `.md` files (parsed and converted into new editable documents; other file types are rejected with a validation error).
  * **Export:** Export any document directly to **Markdown (`.md`)** or **PDF**.
* **Role-Based Sharing:** Share documents with other users as **`editor`** (read/write) or **`viewer`** (read-only), with clear **Owned by me** vs. **Shared with me** dashboard views and strict backend RBAC/IDOR enforcement.

---

## Tech Stack

* **Frontend:** Next.js (App Router), React, TypeScript, Tailwind CSS, Redux Toolkit, Axios, Tiptap
* **Backend:** Python, Django, Django REST Framework, SimpleJWT, `bleach`
* **Database:** Neon Postgres (pooled) in production; automatic SQLite fallback for quick local runs

---

## Prerequisites

* **Python** 3.10+
* **Node.js** 18+ and **npm**
* *(Optional)* A **Neon Postgres** connection string (if omitted, Django automatically falls back to local SQLite `db.sqlite3`).

---

## Local Setup & Run Instructions

### 1. Backend Setup (Django / DRF)

```bash
cd backend

# Create and activate a virtual environment
python3 -m venv venv
source venv/bin/activate         # macOS / Linux
# venv\Scripts\activate          # Windows

# Install dependencies
pip install -r requirements.txt
```

Create a `backend/.env` file (or copy from `backend/.env.example`):

```env
SECRET_KEY=dev-secret-key-change-in-production
DEBUG=True
ALLOWED_HOSTS=localhost,127.0.0.1
CORS_ALLOWED_ORIGINS=http://localhost:3000

# Optional: Neon Postgres pooled connection string.
# Leave unset to use local SQLite automatically.
# DATABASE_URL=postgresql://<user>:<password>@<host>-pooler.neon.tech/neondb?sslmode=require
```

Run migrations, seed the demo accounts/documents, and start the API server:

```bash
python manage.py migrate
python manage.py seed_demo
python manage.py runserver
```

The backend API will be running at `http://localhost:8000`.

---

### 2. Frontend Setup (Next.js)

Open a second terminal:

```bash
cd frontend
npm install
```

Create a `frontend/.env.local` file:

```env
NEXT_PUBLIC_API_URL=http://localhost:8000
```

Start the development server:

```bash
npm run dev
```

Open <http://localhost:3000> in your browser.

---

## Demo Accounts (Seeded via `seed_demo`)

You can sign in using the one-click demo buttons on `/login` or with these credentials to test Owner, Editor, and Viewer sharing flows:

| Account | Email | Password |
| :--- | :--- | :--- |
| **Shreyansh** | `shreyansh@demo.com` | `demo1234` |
| **Arihant** | `arihant@demo.com` | `demo1234` |

---

## Running Automated Tests

From the `backend/` directory (with your virtual environment activated):

```bash
python manage.py test
```

The `APITestCase` suite verifies:

* Unauthenticated request blocking (`401`)
* RBAC & IDOR boundaries (`403` for unshared users, viewer edit attempts, and editor delete/share attempts)
* Server-side `bleach` XSS stripping while preserving intentional rich-text formatting
* File upload validation (`.md` accepted, `.exe` rejected)

---

## Additional Documentation

* [`ARCHITECTURE.md`](https://docs.google.com/document/d/1dfcK8x55PSuZuSL-Yj4xAbYsU59Yw6xj/edit#heading=h.x0qmbdymfvxj) — System design, data model, security/IDOR rationale, and tradeoffs
* [`AI_WORKFLOW.md`](https://docs.google.com/document/d/1fhvO23jNaUi-rXvW2bzXwU_GCNSeaWoT/edit#heading=h.d2esv4bjsvmp) — AI tools used, acceleration areas, bugs caught, and verification gates
* [`SUBMISSION.md`](https://docs.google.com/document/d/1z5llmIOqlQtB83JU0pJzFLbVkF9w_bQj/edit#heading=h.ijwlr9320kqj) — Deliverable manifest, live URLs, and reviewer quick-start guide
