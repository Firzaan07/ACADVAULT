import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { OAuth2Client } from 'google-auth-library';
import jwt from 'jsonwebtoken';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:8080',
  credentials: true,
}));
app.use(express.json());

// Google OAuth Client
const oauth2Client = new OAuth2Client(
  process.env.GOOGLE_CLIENT_ID,
  process.env.GOOGLE_CLIENT_SECRET,
  `${process.env.FRONTEND_URL || 'http://localhost:8080'}/auth/callback`
);

// Verify Google ID Token
async function verifyGoogleToken(token) {
  try {
    const ticket = await oauth2Client.verifyIdToken({
      idToken: token,
      audience: process.env.GOOGLE_CLIENT_ID,
    });
    const payload = ticket.getPayload();
    return payload;
  } catch (error) {
    console.error('Token verification error:', error.message);
    throw new Error('Invalid or expired token');
  }
}

// Mock user database - Replace with real database in production
const mockUsers = {
  'admin@school.edu': {
    id: '1',
    email: 'admin@school.edu',
    name: 'Dr. Sarah Johnson',
    role: 'admin',
  },
  'faculty@school.edu': {
    id: '2',
    email: 'faculty@school.edu',
    name: 'Prof. Michael Chen',
    role: 'faculty',
  },
  'student@school.edu': {
    id: '3',
    email: 'student@school.edu',
    name: 'Emily Williams',
    role: 'student',
  },
};

// Determine user role based on email domain or custom logic
function determineUserRole(email) {
  if (email.includes('admin')) return 'admin';
  if (email.includes('faculty')) return 'faculty';
  return 'student';
}

// Generate JWT token
function generateToken(user) {
  return jwt.sign(
    { id: user.id, email: user.email, role: user.role },
    process.env.JWT_SECRET || 'your-secret-key',
    { expiresIn: '24h' }
  );
}

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({ status: 'ok', message: 'Backend is running' });
});

// Traditional login endpoint
app.post('/api/auth/login', (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password are required' });
    }

    const user = mockUsers[email];

    // In production, verify password with hashed password
    if (user && password === 'admin123' || password === 'faculty123' || password === 'student123') {
      const token = generateToken(user);
      return res.json({
        success: true,
        user: {
          id: user.id,
          email: user.email,
          name: user.name,
          role: user.role,
        },
        token,
      });
    }

    return res.status(401).json({ error: 'Invalid email or password' });
  } catch (error) {
    console.error('Login error:', error);
    return res.status(500).json({ error: 'Login failed' });
  }
});

// Google OAuth: Get authorization URL
app.get('/api/auth/google/url', (req, res) => {
  try {
    const scopes = [
      'https://www.googleapis.com/auth/userinfo.profile',
      'https://www.googleapis.com/auth/userinfo.email',
    ];

    const url = oauth2Client.generateAuthUrl({
      access_type: 'offline',
      scope: scopes,
    });

    res.json({ url });
  } catch (error) {
    console.error('Error generating auth URL:', error);
    res.status(500).json({ error: 'Failed to generate auth URL' });
  }
});

// Google OAuth: Handle callback and exchange code for token
app.post('/api/auth/google/callback', async (req, res) => {
  try {
    console.log('Google callback received. Request body keys:', Object.keys(req.body));
    const { code, token, email } = req.body;
    let googleUser = null;

    // Handle JWT token from Google frontend SDK (GoogleLogin component)
    if (token) {
      console.log('Processing JWT token from frontend...');
      try {
        const verified = await verifyGoogleToken(token);
        console.log('Token verified successfully. User email:', verified.email);
        googleUser = {
          email: verified.email,
          name: verified.name || verified.email.split('@')[0],
          picture: verified.picture,
          sub: verified.sub,
        };
      } catch (err) {
        console.error('Token verification failed:', err.message);
        return res.status(401).json({ 
          error: 'Invalid Google token',
          details: err.message 
        });
      }
    }
    // Handle authorization code (traditional OAuth flow)
    else if (code) {
      console.log('Processing authorization code...');
      try {
        const { tokens } = await oauth2Client.getToken(code);
        oauth2Client.setCredentials(tokens);

        const response = await oauth2Client.request({
          url: 'https://www.googleapis.com/oauth2/v2/userinfo',
        });

        googleUser = response.data;
        console.log('User info retrieved from code. Email:', googleUser.email);
      } catch (err) {
        console.error('Code exchange failed:', err.message);
        return res.status(401).json({ 
          error: 'Invalid authorization code',
          details: err.message 
        });
      }
    } else {
      console.log('No token or code provided in request');
      return res.status(400).json({ error: 'Token or code is required' });
    }

    if (!googleUser || !googleUser.email) {
      return res.status(400).json({ error: 'Unable to get user email from Google' });
    }

    const { email: gEmail, name, picture } = googleUser;
    console.log('Processing user:', gEmail);

    // Check if user exists in mock database
    let user = mockUsers[gEmail];
    if (!user) {
      console.log('User not found in database. Returning role selection required.');
      // User doesn't exist - need role assignment
      // Return 403 with needsRoleSelection flag
      return res.status(403).json({
        success: false,
        code: 'ROLE_NOT_ASSIGNED',
        message: 'User needs to complete role setup',
        googleUser: {
          email: gEmail,
          name,
          picture,
        },
      });
    } else {
      console.log('User found in database with role:', user.role);
      // Update user avatar if using Google
      user.avatar = picture;
    }

    // Generate JWT token
    const appToken = generateToken(user);

    console.log('Authentication successful for:', user.email);
    return res.json({
      success: true,
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role,
        avatar: user.avatar,
      },
      token: appToken,
    });
  } catch (error) {
    console.error('Google callback error:', error);
    return res.status(500).json({ 
      error: 'Authentication failed', 
      details: error.message 
    });
  }
});

// Save user profile after role selection
app.post('/api/auth/google/profile', async (req, res) => {
  try {
    const { googleUser, roleData } = req.body;

    if (!googleUser || !googleUser.email) {
      return res.status(400).json({ error: 'Invalid user data' });
    }

    if (!roleData || !roleData.role) {
      return res.status(400).json({ error: 'Role data is required' });
    }

    const { email, name, picture } = googleUser;
    const { role, fullName, organizationName, department, employeeId, studentId, academicYear } = roleData;

    // Create or update user
    const userId = `user_${Date.now()}`;
    const user = {
      id: userId,
      email,
      name: fullName || name,
      role,
      avatar: picture,
      ...(role === 'admin' && { organizationName }),
      ...(role === 'faculty' && { department, employeeId }),
      ...(role === 'student' && { department, studentId, academicYear }),
    };

    // In production, save to database
    mockUsers[email] = user;

    // Generate JWT token
    const token = generateToken(user);

    return res.json({
      success: true,
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role,
        avatar: user.avatar,
      },
      token,
    });
  } catch (error) {
    console.error('Profile save error:', error);
    return res.status(500).json({ error: 'Failed to save profile', details: error.message });
  }
});

// Verify token endpoint
app.post('/api/auth/verify', (req, res) => {
  try {
    const token = req.headers.authorization?.split(' ')[1];

    if (!token) {
      return res.status(401).json({ error: 'No token provided' });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'your-secret-key');
    return res.json({ valid: true, user: decoded });
  } catch (error) {
    console.error('Token verification error:', error);
    return res.status(401).json({ error: 'Invalid token' });
  }
});

// Logout endpoint (for cleanup if needed)
app.post('/api/auth/logout', (req, res) => {
  // In production, you might want to invalidate tokens in a blacklist
  res.json({ success: true, message: 'Logged out successfully' });
});

// Start server
app.listen(PORT, () => {
  console.log(`🚀 Backend server running on http://localhost:${PORT}`);
  console.log(`📋 Frontend URL: ${process.env.FRONTEND_URL || 'http://localhost:8080'}`);
});
