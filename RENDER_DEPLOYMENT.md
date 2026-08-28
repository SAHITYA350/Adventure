# Render Deployment Guide: Frontend & Backend

This guide walks you through deploying both the **FastAPI Backend** and the **Vite React Frontend** to [Render](https://render.com/) for free.

---

## Option 1: Blueprint Deployment (Recommended & Fastest)

Render can automatically deploy the entire stack using the [`render.yaml`](./render.yaml) file included in this repository.

1. Push your code to GitHub / GitLab.
2. Go to your [Render Dashboard](https://dashboard.render.com/).
3. Click **New +** → **Blueprint**.
4. Connect your `Choose-Your-Own-Adventure-AI` repository.
5. Render will automatically detect the Backend Web Service, Frontend Static Site, and PostgreSQL Database.
6. Fill in the environment variables:
   - `GROQ_API_KEY`: Your Groq key (e.g. `gsk_...`)
   - `VITE_CLERK_PUBLISHABLE_KEY`: Your Clerk publishable key (`pk_test_...` from [dashboard.clerk.com](https://dashboard.clerk.com/))
   - `VITE_API_BASE_URL`: Set to your backend's Render URL (e.g. `https://choose-your-own-adventure-backend.onrender.com/api`)
7. Click **Apply**.

---

## Option 2: Manual Deployment

### 1. Deploy the Backend (Web Service)

1. In Render Dashboard, click **New +** → **Web Service**.
2. Connect your GitHub repository.
3. Configure the following settings:
   - **Name**: `adventure-ai-backend`
   - **Root Directory**: `backend`
   - **Runtime**: `Python`
   - **Build Command**: `pip install -r requirements.txt`
   - **Start Command**: `uvicorn main:app --host 0.0.0.0 --port $PORT`
   - **Instance Type**: `Free`
4. Add **Environment Variables**:
   - `GROQ_API_KEY` = `gsk_...`
   - `DEFAULT_GROQ_MODEL` = `llama-3.3-70b-versatile`
   - `API_PREFIX` = `/api`
   - `DEBUG` = `False`
   - `ALLOWED_ORIGINS` = `*`
   - `DATABASE_URL` = *(Optional: link to your PostgreSQL database URL, otherwise it automatically falls back to SQLite)*
5. Click **Create Web Service**.
6. Once deployed, copy your backend URL (e.g. `https://adventure-ai-backend.onrender.com`).

---

### 2. Deploy the Frontend (Static Site)

1. In Render Dashboard, click **New +** → **Static Site**.
2. Connect your GitHub repository.
3. Configure the following settings:
   - **Name**: `adventure-ai-frontend`
   - **Root Directory**: `frontend`
   - **Build Command**: `npm install && npm run build`
   - **Publish Directory**: `dist`
4. In **Redirects / Rewrites** tab:
   - Click **Add Rule**
   - **Source**: `/*`
   - **Destination**: `/index.html`
   - **Action**: `Rewrite`
5. Add **Environment Variables**:
   - `VITE_API_BASE_URL` = `https://your-backend-name.onrender.com/api`
   - `VITE_CLERK_PUBLISHABLE_KEY` = `pk_test_...` *(From Clerk Dashboard -> API Keys)*
6. Click **Create Static Site**.

---

## 3. Configuring Clerk Authentication for Production

1. In [Clerk Dashboard](https://dashboard.clerk.com/):
   - Under **Configure** → **Domains / Paths**, add your Render frontend domain (e.g. `adventure-ai-frontend.onrender.com`).
   - Under **User & Authentication** → **Social Connections**, enable **Google**.
   - Under **User & Authentication** → **Email, Phone, Username**, ensure **Email verification code (OTP)** and **Password reset via OTP** are enabled.
