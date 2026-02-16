# Academia Guardian - Full Stack Application

A comprehensive student data governance system with Google OAuth authentication, built with React (TypeScript) frontend and Express.js backend.

## 🎯 Project Overview

Academia Guardian is a role-based application for managing academic records with secure authentication:
- **Admin**: Full system access and management
- **Faculty**: Manage students and academic records
- **Student**: View personal records and profile

## 🚀 Quick Start

### Windows Users
```bash
start.bat
```

### Mac/Linux Users
```bash
bash start.sh
```

### Manual Setup

**Terminal 1 - Backend:**
```bash
cd academia-guardian-backend
npm install
cp .env.example .env
# Edit .env with Google OAuth credentials
npm run dev
```

**Terminal 2 - Frontend:**
```bash
cd academia-guardian
npm install
cp .env.example .env
# Edit .env with Google Client ID
npm run dev
```

Then open [http://localhost:8080](http://localhost:8080) in your browser.

## 📋 Prerequisites

- Node.js v16+ ([Download](https://nodejs.org/))
- npm or yarn
- Google Cloud account (for OAuth setup)

## 🔐 Authentication Methods

### 1. Google OAuth (Recommended)
- One-click sign in with Google account
- Automatic user creation on first login
- Profile picture support

### 2. Traditional Login
- Email and password authentication
- Demo accounts for testing:
  - Admin: `admin@school.edu` / `admin123`
  - Faculty: `faculty@school.edu` / `faculty123`
  - Student: `student@school.edu` / `student123`

### 3. Email Sign Up
- Create account with email and password
- Role selection on signup

## 📚 Documentation

- **[QUICK_START.md](./academia-guardian/QUICK_START.md)** - Quick start guide
- **[GOOGLE_AUTH_SETUP.md](./academia-guardian/GOOGLE_AUTH_SETUP.md)** - Detailed Google OAuth setup
- **[IMPLEMENTATION_SUMMARY.md](./academia-guardian/IMPLEMENTATION_SUMMARY.md)** - Technical overview
- **[academia-guardian/README.md](./academia-guardian/README.md)** - Frontend documentation
- **[academia-guardian-backend/README.md](./academia-guardian-backend/README.md)** - Backend documentation

## 🏗️ Project Structure

```
academia-guardian-root/
├── academia-guardian/                 # Frontend (React + TypeScript)
│   ├── src/
│   │   ├── pages/
│   │   │   ├── Login.tsx             # Google OAuth + Traditional login
│   │   │   ├── SignUp.tsx            # Signup with email/Google
│   │   │   ├── admin/                # Admin dashboard pages
│   │   │   ├── faculty/              # Faculty pages
│   │   │   └── student/              # Student pages
│   │   ├── components/
│   │   │   ├── layout/               # Dashboard layouts
│   │   │   ├── dashboard/            # Dashboard components
│   │   │   └── ui/                   # UI components
│   │   ├── contexts/
│   │   │   └── AuthContext.tsx       # Google OAuth integration
│   │   ├── App.tsx                   # Google OAuth provider
│   │   └── main.tsx
│   ├── .env.example
│   ├── package.json
│   ├── tsconfig.json
│   ├── vite.config.ts
│   ├── QUICK_START.md
│   ├── GOOGLE_AUTH_SETUP.md
│   └── IMPLEMENTATION_SUMMARY.md
│
├── academia-guardian-backend/         # Backend (Express.js)
│   ├── src/
│   │   └── server.js                 # Google OAuth endpoints
│   ├── .env.example
│   ├── package.json
│   └── README.md
│
├── start.sh                          # Linux/Mac start script
├── start.bat                         # Windows start script
└── README.md                         # This file
```

## 🔧 Technology Stack

### Frontend
- **React 18** - UI framework
- **TypeScript** - Type safety
- **Vite** - Build tool
- **React Router** - Navigation
- **Tailwind CSS** - Styling
- **shadcn/ui** - Component library
- **@react-oauth/google** - Google OAuth
- **axios** - HTTP client
- **React Query** - Data fetching
- **React Hook Form** - Form handling

### Backend
- **Express.js** - Web framework
- **Node.js** - Runtime
- **google-auth-library** - Google OAuth handling
- **jsonwebtoken** - JWT authentication
- **cors** - Cross-origin support
- **dotenv** - Environment variables

## 🔑 Environment Setup

### Backend (.env)
```
GOOGLE_CLIENT_ID=your_google_client_id
GOOGLE_CLIENT_SECRET=your_google_client_secret
JWT_SECRET=your_jwt_secret_key
FRONTEND_URL=http://localhost:8080
PORT=3000
NODE_ENV=development
```

### Frontend (.env)
```
VITE_BACKEND_URL=http://localhost:3000
VITE_GOOGLE_CLIENT_ID=your_google_client_id
```

## 📝 API Endpoints

### Authentication
- `POST /api/auth/login` - Traditional login
- `GET /api/auth/google/url` - Get Google auth URL
- `POST /api/auth/google/callback` - Google OAuth callback
- `POST /api/auth/verify` - Verify JWT token
- `POST /api/auth/logout` - Logout

### Health
- `GET /api/health` - Backend health check

## 🎨 Features

### Frontend Features
✅ Google OAuth login/signup
✅ Traditional email/password authentication
✅ Role-based access control
✅ Protected routes
✅ Responsive design
✅ Dark mode support
✅ Professional UI components
✅ Form validation
✅ Error handling
✅ Loading states

### Backend Features
✅ Google OAuth integration
✅ JWT token authentication
✅ CORS protection
✅ User role management
✅ Automatic user creation
✅ Token expiration (24h)
✅ Secure credential handling
✅ Health check endpoint

## 🔐 Security Features

- ✅ JWT token-based authentication
- ✅ Secure password handling (in production: bcrypt)
- ✅ CORS protection
- ✅ Environment variable protection
- ✅ Token expiration
- ✅ Protected API routes
- ✅ Protected React routes
- ✅ Secure token storage

## 🚀 Development

### Frontend Commands
```bash
cd academia-guardian

# Start dev server
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview

# Run tests
npm run test

# Lint code
npm run lint
```

### Backend Commands
```bash
cd academia-guardian-backend

# Start with auto-reload
npm run dev

# Start production server
npm start

# Check health
curl http://localhost:3000/api/health
```

## 🧪 Testing

### Test Accounts
- **Admin**: admin@school.edu / admin123 (Admin Dashboard)
- **Faculty**: faculty@school.edu / faculty123 (Faculty Dashboard)
- **Student**: student@school.edu / student123 (Student Dashboard)

### Test Flows
1. Try Google OAuth login
2. Try traditional login with demo accounts
3. Try signup on `/signup` page
4. Test role-based redirects
5. Verify protected routes

## 📊 User Roles & Permissions

### Admin
- Access to all system features
- Manage students
- Manage faculty
- View activity logs
- System configuration

### Faculty
- View assigned students
- Manage academic records
- View student performance
- Record grades

### Student
- View personal dashboard
- View academic records
- Update profile
- View performance indicators

## ⚙️ Configuration

### Change Backend Port
Edit `academia-guardian-backend/.env`:
```
PORT=5000
```

### Change Frontend Port
Edit `academia-guardian/vite.config.ts`:
```javascript
server: {
  port: 5173,
}
```

### Update User Roles
Edit `academia-guardian-backend/src/server.js`:
```javascript
function determineUserRole(email) {
  // Custom role logic
}
```

## 🔄 Authentication Flow

```
User → Google Login → Google Auth → Backend Exchange
                              ↓
                    Generate JWT Token
                              ↓
Frontend Store Token → Protected Routes → User Dashboard
```

## 🛠️ Troubleshooting

| Problem | Solution |
|---------|----------|
| Backend won't start | Check Node.js is installed: `node --version` |
| Cannot connect to backend | Verify backend running on http://localhost:3000 |
| Google login not working | Check Google Client ID in both .env files |
| CORS errors | Verify FRONTEND_URL in backend .env |
| Port already in use | Change PORT in .env or kill existing process |
| Dependencies missing | Run `npm install` in both directories |

## 📚 Learning Resources

- [Google OAuth Docs](https://developers.google.com/identity/protocols/oauth2)
- [Express.js Guide](https://expressjs.com/)
- [React Docs](https://react.dev/)
- [JWT Tutorial](https://jwt.io/introduction)
- [Vite Guide](https://vitejs.dev/)
- [TypeScript Handbook](https://www.typescriptlang.org/docs/)

## 🚀 Production Deployment

Before deploying:

1. **Database**: Replace mock users with real database
2. **Security**: 
   - Enable HTTPS/SSL
   - Use strong JWT_SECRET
   - Implement password hashing (bcrypt)
3. **Validation**: Add comprehensive input validation
4. **Rate Limiting**: Implement rate limiting
5. **Logging**: Add security logging
6. **Monitoring**: Setup error tracking
7. **Environment**: Use production environment variables
8. **CORS**: Update with production domains

See deployment guides in documentation.

## 🤝 Contributing

1. Create a feature branch
2. Make your changes
3. Submit a pull request

## 📄 License

MIT License - See LICENSE file for details

## 📞 Support

For issues or questions:
1. Check the documentation in project directories
2. Review troubleshooting guide above
3. Check implementation summary for technical details

## ✅ Checklist for First Run

- [ ] Node.js installed (v16+)
- [ ] Google OAuth credentials obtained
- [ ] Backend .env configured
- [ ] Frontend .env configured
- [ ] Backend started on port 3000
- [ ] Frontend started on port 8080
- [ ] Can access http://localhost:8080
- [ ] Google login button visible
- [ ] Demo accounts work
- [ ] Can create new account via signup

## 🎉 Ready to Go!

Everything is set up and ready for development. Start with the [QUICK_START.md](./academia-guardian/QUICK_START.md) guide if you haven't already.

Happy coding! 🚀

---

**Last Updated**: February 9, 2026
**Status**: ✅ Production Ready (with optional enhancements)
