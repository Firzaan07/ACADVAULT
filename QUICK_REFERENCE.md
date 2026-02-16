# 🚀 Quick Reference Card

## Getting Started in 3 Steps

### Step 1: Get Google Credentials
```
Visit: https://console.cloud.google.com/
1. Create new project
2. Enable Google+ API
3. Create OAuth 2.0 Web credentials
4. Add redirect URI: http://localhost:3000/api/auth/google/callback
5. Copy Client ID and Client Secret
```

### Step 2: Setup & Run
```bash
# Backend
cd academia-guardian-backend
cp .env.example .env
# Edit .env with Google credentials
npm run dev

# Frontend (new terminal)
cd academia-guardian
cp .env.example .env
# Edit .env with Google Client ID
npm run dev
```

### Step 3: Test
```
Open: http://localhost:8080
Try: Google login or demo account
```

---

## 🔑 Demo Accounts

| Role | Email | Password |
|------|-------|----------|
| Admin | admin@school.edu | admin123 |
| Faculty | faculty@school.edu | faculty123 |
| Student | student@school.edu | student123 |

---

## 📋 Environment Variables

### Backend (.env)
```
GOOGLE_CLIENT_ID=your_client_id
GOOGLE_CLIENT_SECRET=your_client_secret
JWT_SECRET=your_secret_key
FRONTEND_URL=http://localhost:8080
PORT=3000
NODE_ENV=development
```

### Frontend (.env)
```
VITE_BACKEND_URL=http://localhost:3000
VITE_GOOGLE_CLIENT_ID=your_client_id
```

---

## 🔗 Key URLs

| Service | URL |
|---------|-----|
| Frontend | http://localhost:8080 |
| Backend | http://localhost:3000 |
| Backend Health | http://localhost:3000/api/health |
| Google Cloud | https://console.cloud.google.com/ |

---

## 📡 Main API Endpoints

```
POST   /api/auth/login                 # Traditional login
GET    /api/auth/google/url            # Get Google auth URL
POST   /api/auth/google/callback       # Google OAuth callback
POST   /api/auth/verify                # Verify token
POST   /api/auth/logout                # Logout
GET    /api/health                     # Health check
```

---

## 📁 Important Files

| File | Purpose |
|------|---------|
| `academia-guardian/src/pages/Login.tsx` | Login page with Google OAuth |
| `academia-guardian/src/pages/SignUp.tsx` | Signup page |
| `academia-guardian/src/contexts/AuthContext.tsx` | Auth state management |
| `academia-guardian-backend/src/server.js` | Backend server |
| `.env.example` | Environment template |

---

## 🎯 Common Commands

```bash
# Backend
npm run dev         # Start with auto-reload
npm start           # Start server

# Frontend
npm run dev         # Start dev server
npm run build       # Build for production
npm run test        # Run tests
npm run lint        # Lint code
```

---

## ⚙️ Configure Ports

**Backend:** Edit `academia-guardian-backend/.env`
```
PORT=5000
```

**Frontend:** Edit `academia-guardian/vite.config.ts`
```javascript
server: { port: 5173 }
```

---

## 🔐 Security Notes

- ✅ Keep `.env` files secret (never commit)
- ✅ Use strong JWT_SECRET in production
- ✅ Enable HTTPS in production
- ✅ Update CORS for production domains
- ✅ Implement password hashing (bcrypt)

---

## 🆘 Quick Fixes

| Issue | Fix |
|-------|-----|
| Backend won't start | Check `npm install` was run |
| Port in use | Change PORT in .env or kill process |
| Cannot connect | Ensure both servers are running |
| Google auth fails | Check Client ID in both .env files |
| CORS error | Verify FRONTEND_URL in backend .env |

---

## 📚 Full Documentation

- [README.md](./README.md) - Project overview
- [QUICK_START.md](./academia-guardian/QUICK_START.md) - Detailed setup
- [GOOGLE_AUTH_SETUP.md](./academia-guardian/GOOGLE_AUTH_SETUP.md) - Google OAuth guide
- [IMPLEMENTATION_SUMMARY.md](./academia-guardian/IMPLEMENTATION_SUMMARY.md) - Technical details

---

## 🎨 Login Page Features

- ✅ Google OAuth button
- ✅ Email/password login
- ✅ Demo account shortcuts
- ✅ Signup link
- ✅ Error handling
- ✅ Loading states
- ✅ Professional UI

---

## 🔄 Authentication Flow

1. User clicks "Sign in with Google"
2. Redirected to Google login
3. User authenticates
4. Backend exchanges code for tokens
5. Backend returns JWT + user info
6. Frontend stores JWT locally
7. User redirected to dashboard

---

## 📊 User Roles

| Role | Access |
|------|--------|
| Admin | Full system access |
| Faculty | Manage students & records |
| Student | View own dashboard & records |

---

## ✨ What's Implemented

Backend:
- ✅ Express.js server
- ✅ Google OAuth integration
- ✅ JWT authentication
- ✅ User management
- ✅ CORS protection

Frontend:
- ✅ Google login/signup
- ✅ Traditional login
- ✅ Protected routes
- ✅ Role-based redirects
- ✅ Token persistence

---

## 🚀 Production Checklist

- [ ] Replace mock database with real DB
- [ ] Add password hashing (bcrypt)
- [ ] Enable HTTPS/SSL
- [ ] Update CORS settings
- [ ] Configure production environment variables
- [ ] Setup logging
- [ ] Add rate limiting
- [ ] Implement token refresh
- [ ] Add email verification
- [ ] Setup CI/CD

---

## 📞 Support

**Setup Issues:** See [GOOGLE_AUTH_SETUP.md](./academia-guardian/GOOGLE_AUTH_SETUP.md)
**Quick Help:** See [QUICK_START.md](./academia-guardian/QUICK_START.md)
**Technical:** See [IMPLEMENTATION_SUMMARY.md](./academia-guardian/IMPLEMENTATION_SUMMARY.md)

---

**Ready to start?** → See [QUICK_START.md](./academia-guardian/QUICK_START.md)

Created: February 9, 2026 | Status: ✅ Ready to Use
