# DEPLOYMENT GUIDE - IELTS PRACTICE SYSTEM

## ✅ PREREQUISITES
- Domain name (optional)
- GitHub repository
- Accounts: Vercel (frontend), Railway/Render (backend), Stripe (payments)
- OpenAI API key

## 🧪 ENVIRONMENTS
- Development (local)
- Production (cloud hosting)

## 🔐 ENVIRONMENT VARIABLES
```
# Backend
PORT=4000
DATABASE_URL=postgres://user:pass@host:5432/ielts
JWT_SECRET=your_jwt_secret
OPENAI_API_KEY=sk-...
STRIPE_SECRET_KEY=sk_live_...
FILE_STORAGE_PATH=./uploads

# Frontend
VITE_API_BASE_URL=https://api.yourdomain.com
STRIPE_PUBLIC_KEY=pk_live_...
```

## 🚀 DEPLOY BACKEND (Railway/Render)
1. Push backend code to GitHub
2. Create new service on Railway/Render
3. Connect GitHub repo
4. Add PostgreSQL database plugin
5. Set environment variables
6. Deploy and note the API URL

## 🌐 DEPLOY FRONTEND (Vercel)
1. Push frontend code to GitHub
2. Import project in Vercel
3. Set VITE_API_BASE_URL to backend URL
4. Add Stripe public key
5. Deploy and link custom domain (optional)

## 📂 FILE STORAGE (MVP)
- Local storage on backend server at /uploads
- Limit file size to 10MB
- Future: move to S3 or similar

## 🔁 POST-DEPLOY CHECKLIST
- API endpoints reachable
- CORS configured correctly
- SSL enabled (HTTPS)
- Stripe test payment works
- OpenAI API calls return results
- File uploads success

## 🧯 ROLLBACK PLAN
- Keep previous deployment alive until new one verified
- Use Railway/Render redeploy to previous commit
- Restore DB backup if needed

## 🔍 MONITORING (Basic)
- Enable logs on backend
- 404/500 error rate tracking
- Stripe dashboard for payments
- OpenAI usage dashboard

