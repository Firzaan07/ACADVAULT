# Quick Start Guide

## 🚀 Get Started in 5 Minutes

### Prerequisite: Google OAuth Setup
You must first set up Google OAuth credentials. See [GOOGLE_AUTH_SETUP.md](./GOOGLE_AUTH_SETUP.md) for detailed instructions.

Once you have your credentials, follow these steps:

### 1. Setup Backend

```bash
# Navigate to backend directory
cd academia-guardian-backend

# Install dependencies
npm install

# Create .env file with your credentials
cp .env.example .env

# Edit .env with your Google credentials
# GOOGLE_CLIENT_ID=your_client_id
# GOOGLE_CLIENT_SECRET=your_client_secret
# JWT_SECRET=your_secret_key

# Start backend server
npm run dev
```

Backend will run on `http://localhost:3000`

### 2. Setup Frontend (in a new terminal)

```bash
# Navigate to frontend directory
cd academia-guardian

# Install dependencies (if not already installed)
npm install

# Create .env file with your credentials
cp .env.example .env

# Edit .env with your Google Client ID
# VITE_GOOGLE_CLIENT_ID=your_client_id

# Start frontend development server
npm run dev
```

Frontend will run on `http://localhost:8080`

### 3. Open in Browser

- Open `http://localhost:8080` in your browser
- You'll see the login page
- Try Google login or use demo accounts:
  - **Admin**: admin@school.edu / admin123
  - **Faculty**: faculty@school.edu / faculty123
  - **Student**: student@school.edu / student123

## 📁 Project Structure

```
academia-guardian/              # Frontend React App
├── src/
│   ├── pages/
│   │   ├── Login.tsx           # Google OAuth login
│   │   ├── SignUp.tsx          # Google OAuth signup
│   │   ├── admin/              # Admin dashboard pages
│   │   ├── faculty/            # Faculty pages
│   │   └── student/            # Student pages
│   ├── contexts/
│   │   └── AuthContext.tsx     # Auth state & Google integration
│   ├── components/             # Reusable components
│   └── App.tsx                 # Google OAuth provider wrapper
├── .env.example                # Environment template
└── GOOGLE_AUTH_SETUP.md        # Full setup guide

academia-guardian-backend/      # Express.js Backend
├── src/
│   └── server.js               # Google OAuth endpoints
├── .env.example                # Environment template
├── package.json
└── README.md
```

## 🔑 Key Features

### Authentication Methods
1. **Google OAuth** - Sign in with Google account
2. **Traditional Login** - Email and password
3. **Demo Accounts** - Quick testing without Google

### User Roles
- **Admin** - Full system access
- **Faculty** - Manage students and academic records
- **Student** - View personal records and profile

### Security Features
- ✅ JWT token-based authentication
- ✅ Secure credential handling
- ✅ Protected routes
- ✅ Token storage in localStorage
- ✅ CORS protection

## 📝 API Endpoints

### Authentication
- `POST /api/auth/login` - Traditional login
- `GET /api/auth/google/url` - Get Google auth URL
- `POST /api/auth/google/callback` - Google OAuth callback
- `POST /api/auth/verify` - Verify JWT token
- `POST /api/auth/logout` - Logout

### Health
- `GET /api/health` - Check backend status

## 🎯 Common Tasks

### Add User to Backend
Edit backend `server.js` and add to `mockUsers` object:
```javascript
'newuser@school.edu': {
  id: 'unique_id',
  email: 'newuser@school.edu',
  name: 'User Name',
  role: 'student',
}
```

### Change Redirect After Login
Edit frontend `Login.tsx` - modify the role-based redirect logic in `handleSubmit`.

### Add Backend Routes
Edit backend `server.js` and add new route handlers before `app.listen()`.

### Connect to Real Database
Replace mock `mockUsers` in backend with database queries (MongoDB, PostgreSQL, etc.).

## ⚠️ Important Notes

- **Keep your .env files secret** - Never commit to version control
- **JWT_SECRET should be strong** - Use a cryptographically secure random string
- **Redirect URIs must match** - Both in Google Cloud Console and .env files
- **CORS is enabled** - Adjust if deploying to different domains

## 🔧 Development

### Frontend Development
```bash
cd academia-guardian
npm run dev      # Start dev server
npm run build    # Build for production
npm run preview  # Preview production build
npm run test     # Run tests
```

### Backend Development
```bash
cd academia-guardian-backend
npm run dev      # Start with auto-reload
npm start        # Start server
```

## 📚 Learn More

- [Google OAuth Documentation](https://developers.google.com/identity/protocols/oauth2)
- [Express.js Guide](https://expressjs.com/)
- [React Documentation](https://react.dev/)
- [JWT Explanation](https://jwt.io/)

## ✅ Checklist

Before deploying to production:
- [ ] Replace mock database with real database
- [ ] Implement password hashing (bcrypt)
- [ ] Add rate limiting
- [ ] Enable HTTPS/SSL
- [ ] Update CORS with production URLs
- [ ] Implement token refresh
- [ ] Add comprehensive error handling
- [ ] Set up logging
- [ ] Test all authentication flows
- [ ] Update security headers

## 🆘 Troubleshooting

**Can't connect to backend?**
- Ensure backend is running on http://localhost:3000
- Check `VITE_BACKEND_URL` in frontend .env

**Google login not working?**
- Verify Google Client ID in both frontend and backend
- Check redirect URIs in Google Cloud Console
- Make sure both .env files are correctly set

**Token errors?**
- Check JWT_SECRET is set in backend .env
- Verify token is being sent correctly from frontend
- Check token hasn't expired (24 hour default)

**Port already in use?**
- Kill the process using the port, or change PORT in .env

For detailed help, see [GOOGLE_AUTH_SETUP.md](./GOOGLE_AUTH_SETUP.md)
