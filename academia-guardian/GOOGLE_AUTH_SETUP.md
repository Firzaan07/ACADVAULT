# Google Authentication Setup Guide

This guide will help you set up Google OAuth authentication for the Academia Guardian application (frontend and backend).

## Overview

The application now includes:
- **Frontend**: React with Google OAuth login/signup
- **Backend**: Express.js server with Google OAuth handling
- **Authentication**: JWT-based token authentication

## Prerequisites

- Node.js (v16+)
- npm or yarn
- Google Cloud Console account
- Two terminal windows (one for backend, one for frontend)

## Step 1: Google Cloud Setup

### 1.1 Create a Google Cloud Project

1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Click on the project dropdown at the top
3. Click "NEW PROJECT"
4. Enter project name: "Academia Guardian"
5. Click "CREATE"

### 1.2 Enable Google+ API

1. In the Cloud Console, go to "APIs & Services" > "Library"
2. Search for "Google+ API"
3. Click on it and click "ENABLE"

### 1.3 Create OAuth 2.0 Credentials

1. Go to "APIs & Services" > "Credentials"
2. Click "Create Credentials" > "OAuth 2.0 Client ID"
3. Choose "Web application"
4. Name it "Academia Guardian Web Client"
5. Add authorized redirect URIs:
   - `http://localhost:8080` (frontend)
   - `http://localhost:8080/auth/callback`
   - `http://localhost:3000/api/auth/google/callback` (backend)
   - `http://localhost:3000` (backend)

6. Click "CREATE"
7. Copy the **Client ID** and **Client Secret** (you'll need these)

## Step 2: Backend Setup

### 2.1 Navigate to Backend Directory

```bash
cd academia-guardian-backend
```

### 2.2 Install Dependencies

```bash
npm install
```

### 2.3 Create .env File

```bash
cp .env.example .env
```

Edit `.env` and fill in:

```
GOOGLE_CLIENT_ID=your_client_id_from_step_1
GOOGLE_CLIENT_SECRET=your_client_secret_from_step_1
JWT_SECRET=your_super_secret_jwt_key_12345
FRONTEND_URL=http://localhost:8080
PORT=3000
NODE_ENV=development
```

### 2.4 Start Backend Server

```bash
npm run dev
```

You should see:
```
🚀 Backend server running on http://localhost:3000
📋 Frontend URL: http://localhost:8080
```

## Step 3: Frontend Setup

### 3.1 Navigate to Frontend Directory

```bash
cd academia-guardian
```

### 3.2 Create .env File

```bash
cp .env.example .env
```

Edit `.env` and fill in:

```
VITE_BACKEND_URL=http://localhost:3000
VITE_GOOGLE_CLIENT_ID=your_client_id_from_step_1
```

### 3.3 Start Frontend Development Server

```bash
npm run dev
```

You should see:
```
  VITE v5.x.x  ready in xxx ms

  ➜  Local:   http://localhost:8080/
```

## Step 4: Test the Application

1. Open http://localhost:8080 in your browser
2. You'll be redirected to the login page
3. Try these authentication methods:

### Option A: Google Login
- Click the Google login button
- You'll be redirected to Google
- Select your Google account
- You'll be logged in automatically

### Option B: Demo Accounts
- Click one of the demo account buttons:
  - **Admin**: admin@school.edu / admin123
  - **Faculty**: faculty@school.edu / faculty123
  - **Student**: student@school.edu / student123

### Option C: Manual Email/Password
- Enter email: `student@school.edu`
- Enter password: `student123`
- Click "Sign In"

### Option D: Sign Up
- Go to `/signup`
- Create a new account with Google or email
- You'll be redirected to your dashboard

## API Endpoints Reference

### Authentication Endpoints

#### 1. Traditional Login
```
POST /api/auth/login
Content-Type: application/json

{
  "email": "student@school.edu",
  "password": "student123"
}

Response:
{
  "success": true,
  "user": {
    "id": "3",
    "email": "student@school.edu",
    "name": "Emily Williams",
    "role": "student"
  },
  "token": "eyJhbGciOiJIUzI1NiIs..."
}
```

#### 2. Get Google Auth URL
```
GET /api/auth/google/url

Response:
{
  "url": "https://accounts.google.com/o/oauth2/v2/auth?..."
}
```

#### 3. Google OAuth Callback
```
POST /api/auth/google/callback
Content-Type: application/json

{
  "code": "google_authorization_code"
}

Response:
{
  "success": true,
  "user": {
    "id": "user_123456",
    "email": "user@gmail.com",
    "name": "User Name",
    "role": "student",
    "avatar": "https://..."
  },
  "token": "eyJhbGciOiJIUzI1NiIs..."
}
```

#### 4. Verify Token
```
POST /api/auth/verify
Authorization: Bearer eyJhbGciOiJIUzI1NiIs...

Response:
{
  "valid": true,
  "user": {
    "id": "3",
    "email": "student@school.edu",
    "role": "student"
  }
}
```

#### 5. Logout
```
POST /api/auth/logout

Response:
{
  "success": true,
  "message": "Logged out successfully"
}
```

#### 6. Health Check
```
GET /api/health

Response:
{
  "status": "ok",
  "message": "Backend is running"
}
```

## Environment Variables

### Backend (.env)

| Variable | Description | Example |
|----------|-------------|---------|
| `GOOGLE_CLIENT_ID` | Google OAuth Client ID | `123456.apps.googleusercontent.com` |
| `GOOGLE_CLIENT_SECRET` | Google OAuth Client Secret | `GOCSPX-...` |
| `JWT_SECRET` | Secret key for JWT tokens | `your_secret_key` |
| `FRONTEND_URL` | Frontend application URL | `http://localhost:8080` |
| `PORT` | Backend server port | `3000` |
| `NODE_ENV` | Environment | `development` or `production` |

### Frontend (.env)

| Variable | Description | Example |
|----------|-------------|---------|
| `VITE_BACKEND_URL` | Backend API URL | `http://localhost:3000` |
| `VITE_GOOGLE_CLIENT_ID` | Google OAuth Client ID | `123456.apps.googleusercontent.com` |

## File Structure

```
academia-guardian/                 # Frontend
├── src/
│   ├── pages/
│   │   ├── Login.tsx            # Login page with Google OAuth
│   │   ├── SignUp.tsx           # Sign up page
│   │   └── ...
│   ├── contexts/
│   │   └── AuthContext.tsx      # Auth state management
│   └── ...
├── .env.example                  # Environment variables template
└── ...

academia-guardian-backend/         # Backend
├── src/
│   └── server.js                # Main server file
├── package.json
├── .env.example                  # Environment variables template
└── ...
```

## Troubleshooting

### "Connection refused" error
- Make sure backend is running: `npm run dev` in backend directory
- Check backend URL in frontend .env: `VITE_BACKEND_URL=http://localhost:3000`

### "Invalid credentials" on Google login
- Verify Google Client ID is correct in both backend and frontend
- Check redirect URIs in Google Cloud Console settings
- Ensure both environment variables are set correctly

### CORS errors
- Verify `FRONTEND_URL` is set correctly in backend .env
- Make sure backend CORS middleware allows frontend origin

### "JWT secret not found" error
- Set `JWT_SECRET` in backend .env file
- Generate a strong random string for security

### Token expired
- Tokens are set to expire in 24 hours by default
- Implement token refresh logic for production

## Production Deployment

Before deploying to production:

1. **Database**: Replace mock user database with real database (MongoDB, PostgreSQL, etc.)
2. **Password Security**: Implement password hashing (bcrypt)
3. **HTTPS**: Use SSL/TLS certificates
4. **CORS**: Update CORS settings with production URLs
5. **Rate Limiting**: Add rate limiting to prevent abuse
6. **Token Refresh**: Implement token refresh mechanism
7. **Validation**: Add comprehensive input validation
8. **Error Handling**: Improve error messages (don't leak sensitive info)
9. **Logging**: Add logging for security auditing
10. **Environment**: Use environment-specific configurations

## Features

### Frontend
- ✅ Google OAuth login
- ✅ Traditional email/password login
- ✅ Sign up with email or Google
- ✅ Role-based access control
- ✅ Protected routes
- ✅ Token storage in localStorage
- ✅ Demo accounts for testing

### Backend
- ✅ Google OAuth handling
- ✅ JWT token generation and verification
- ✅ Traditional login support
- ✅ User role management
- ✅ CORS enabled
- ✅ Health check endpoint

## Support

For issues or questions, refer to:
- [Google OAuth Documentation](https://developers.google.com/identity/protocols/oauth2)
- [Express.js Documentation](https://expressjs.com/)
- [React Documentation](https://react.dev/)

## License

MIT
