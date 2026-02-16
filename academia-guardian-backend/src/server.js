import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { OAuth2Client } from 'google-auth-library';
import jwt from 'jsonwebtoken';
import {
  initializeDatabase,
  generateId,
  userDb,
  adminDb,
  facultyDb,
  studentDb,
  activityLogDb,
} from './database.js';

dotenv.config();
initializeDatabase();

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
const allowedOrigins = [
  process.env.FRONTEND_URL || 'http://localhost:8080',
  'http://localhost:8081',
  'http://localhost:8082',
  'http://localhost:8083',
];

app.use(cors({
  origin: (origin, callback) => {
    // Allow requests from configured dev origins or non-browser tools (no origin)
    if (!origin || allowedOrigins.includes(origin)) {
      callback(null, true);
    } else {
      callback(null, false);
    }
  },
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

// Generate JWT token
function generateToken(user) {
  return jwt.sign(
    { id: user.id, email: user.email, role: user.role },
    process.env.JWT_SECRET || 'your-secret-key',
    { expiresIn: '24h' }
  );
}

// JWT Middleware
function authenticateJWT(req, res, next) {
  const authHeader = req.headers.authorization;
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    return res.status(401).json({ error: 'No token provided' });
  }

  jwt.verify(token, process.env.JWT_SECRET || 'your-secret-key', (err, user) => {
    if (err) {
      return res.status(403).json({ error: 'Invalid token' });
    }
    req.user = user;
    next();
  });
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

    const user = userDb.findByEmail(email);

    if (!user) {
      return res.status(401).json({ error: 'Invalid email or password' });
    }

    // Get role-specific data
    let profileData = null;
    if (user.role === 'admin') {
      profileData = adminDb.findByUserId(user.id);
    } else if (user.role === 'faculty') {
      profileData = facultyDb.findByUserId(user.id);
    } else if (user.role === 'student') {
      profileData = studentDb.findByUserId(user.id);
    }

    const token = generateToken(user);
    return res.json({
      success: true,
      user: {
        id: user.id,
        email: user.email,
        name: profileData?.fullName || 'User',
        role: user.role,
      },
      token,
    });
  } catch (error) {
    console.error('Login error:', error);
    return res.status(500).json({ error: 'Login failed' });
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

    const { email: gEmail, name, picture, sub } = googleUser;
    console.log('Processing user:', gEmail);

    // Check if user exists in database
    let user = userDb.findByEmail(gEmail);
    
    if (!user) {
      console.log('User not found in database. Returning role selection required.');
      // User doesn't exist - need role assignment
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
    }

    // Get role-specific data
    let profileData = null;
    if (user.role === 'admin') {
      profileData = adminDb.findByUserId(user.id);
    } else if (user.role === 'faculty') {
      profileData = facultyDb.findByUserId(user.id);
    } else if (user.role === 'student') {
      profileData = studentDb.findByUserId(user.id);
    }

    // Generate JWT token
    const appToken = generateToken(user);

    console.log('Authentication successful for:', user.email);
    return res.json({
      success: true,
      user: {
        id: user.id,
        email: user.email,
        name: profileData?.fullName || 'User',
        role: user.role,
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
    console.log('Saving user profile...');
    const { googleUser, roleData } = req.body;

    if (!googleUser || !googleUser.email) {
      return res.status(400).json({ error: 'Invalid user data' });
    }

    if (!roleData || !roleData.role) {
      return res.status(400).json({ error: 'Role data is required' });
    }

    const { email, name, picture } = googleUser;
    const { role, fullName, organizationName, department, employeeId, studentId, academicYear } = roleData;

    // Create user
    const userId = userDb.create(email, null, role);
    console.log('User created with ID:', userId);

    // Create role-specific profile
    let profileId = null;
    if (role === 'admin') {
      profileId = adminDb.create(userId, fullName || name, organizationName);
      console.log('Admin profile created:', profileId);
    } else if (role === 'faculty') {
      profileId = facultyDb.create(userId, fullName || name, department, employeeId);
      console.log('Faculty profile created:', profileId);
    } else if (role === 'student') {
      profileId = studentDb.create(userId, fullName || name, department, studentId, academicYear);
      console.log('Student profile created:', profileId);
    }

    // Get user to return
    const user = userDb.findById(userId);
    const token = generateToken(user);

    return res.json({
      success: true,
      user: {
        id: user.id,
        email: user.email,
        name: fullName || name,
        role: user.role,
      },
      token,
    });
  } catch (error) {
    console.error('Profile save error:', error);
    return res.status(500).json({ 
      error: 'Failed to save profile', 
      details: error.message 
    });
  }
});

// Get all students
app.get('/api/students', authenticateJWT, (req, res) => {
  try {
    const students = studentDb.getAll();
    res.json({ success: true, students });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get students by faculty
app.get('/api/faculty/:facultyId/students', authenticateJWT, (req, res) => {
  try {
    const { facultyId } = req.params;
    const students = studentDb.getByFacultyId(facultyId);
    res.json({ success: true, students });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get all faculty
app.get('/api/faculty', authenticateJWT, (req, res) => {
  try {
    const faculty = facultyDb.getAll();
    res.json({ success: true, faculty });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get all admins
app.get('/api/admins', authenticateJWT, (req, res) => {
  try {
    if (req.user.role !== 'admin') {
      return res.status(403).json({ error: 'Only admins can view admin list' });
    }
    const admins = adminDb.getAll();
    res.json({ success: true, admins });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Assign student to faculty (Admin only)
app.post('/api/admin/assign-student', authenticateJWT, (req, res) => {
  try {
    const { studentId, facultyId } = req.body;
    const { id: userId, role } = req.user;

    if (role !== 'admin') {
      return res.status(403).json({ error: 'Only admins can assign students' });
    }

    if (!studentId || !facultyId) {
      return res.status(400).json({ error: 'Student ID and Faculty ID are required' });
    }
    const existingStudent = studentDb.findById(studentId);
    if (!existingStudent) {
      return res.status(404).json({ error: 'Student not found' });
    }

    const faculty = facultyDb.findById(facultyId);
    if (!faculty) {
      return res.status(404).json({ error: 'Faculty not found' });
    }

    const previousFacultyId = existingStudent.assignedFacultyId || null;
    if (previousFacultyId === facultyId) {
      return res.status(400).json({ error: 'Student is already assigned to this faculty' });
    }

    studentDb.assignToFaculty(studentId, facultyId);

    // Log allocation action
    const adminProfile = adminDb.findByUserId(userId);
    const adminName = adminProfile?.fullName || 'Admin';

    let description;
    let action;

    if (previousFacultyId) {
      const previousFaculty = facultyDb.findById(previousFacultyId);
      description = `Reassigned student ${existingStudent.fullName} from ${previousFaculty?.fullName || 'previous faculty'} to ${faculty.fullName}`;
      action = 'update';
    } else {
      description = `Assigned student ${existingStudent.fullName} to faculty ${faculty.fullName}`;
      action = 'create';
    }

    activityLogDb.add({
      userId,
      userName: adminName,
      userRole: 'admin',
      action,
      description,
      targetType: 'student',
      targetId: studentId,
    });

    res.json({ success: true, message: 'Student assigned to faculty' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Remove student from faculty (Admin only)
app.post('/api/admin/remove-student', authenticateJWT, (req, res) => {
  try {
    const { studentId } = req.body;
    const { id: userId, role } = req.user;

    if (role !== 'admin') {
      return res.status(403).json({ error: 'Only admins can remove students' });
    }

    if (!studentId) {
      return res.status(400).json({ error: 'Student ID is required' });
    }
    const existingStudent = studentDb.findById(studentId);
    if (!existingStudent) {
      return res.status(404).json({ error: 'Student not found' });
    }

    const previousFacultyId = existingStudent.assignedFacultyId || null;
    if (!previousFacultyId) {
      return res.status(400).json({ error: 'Student is not currently assigned to any faculty' });
    }

    const previousFaculty = facultyDb.findById(previousFacultyId);

    studentDb.removeFromFaculty(studentId);

    const adminProfile = adminDb.findByUserId(userId);
    const adminName = adminProfile?.fullName || 'Admin';

    const description = `Removed faculty assignment (${previousFaculty?.fullName || 'previous faculty'}) for student ${existingStudent.fullName}`;

    activityLogDb.add({
      userId,
      userName: adminName,
      userRole: 'admin',
      action: 'update',
      description,
      targetType: 'student',
      targetId: studentId,
    });

    res.json({ success: true, message: 'Student removed from faculty' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get students by department
app.get('/api/students/department/:department', authenticateJWT, (req, res) => {
  try {
    const { department } = req.params;
    const students = studentDb.getByDepartment(department);
    res.json({ success: true, students });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get faculty by department
app.get('/api/faculty/department/:department', authenticateJWT, (req, res) => {
  try {
    const { department } = req.params;
    const faculty = facultyDb.getByDepartment(department);
    res.json({ success: true, faculty });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get current student's profile (including assigned faculty)
app.get('/api/me/student', authenticateJWT, (req, res) => {
  try {
    if (req.user.role !== 'student') {
      return res.status(403).json({ error: 'Only students can access this resource' });
    }

    const baseProfile = studentDb.findByUserId(req.user.id);
    if (!baseProfile) {
      return res.status(404).json({ error: 'Student profile not found' });
    }

    const detailedProfile = studentDb.findById(baseProfile.id);
    res.json({ success: true, student: detailedProfile });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get current faculty profile
app.get('/api/me/faculty', authenticateJWT, (req, res) => {
  try {
    if (req.user.role !== 'faculty') {
      return res.status(403).json({ error: 'Only faculty can access this resource' });
    }

    const profile = facultyDb.findByUserId(req.user.id);
    if (!profile) {
      return res.status(404).json({ error: 'Faculty profile not found' });
    }

    res.json({ success: true, faculty: profile });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get system activity logs (Admin only)
app.get('/api/activity/logs', authenticateJWT, (req, res) => {
  try {
    if (req.user.role !== 'admin') {
      return res.status(403).json({ error: 'Only admins can view activity logs' });
    }

    const logs = activityLogDb.getAll();
    res.json({ success: true, logs });
  } catch (error) {
    res.status(500).json({ error: error.message });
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

// Logout endpoint
app.post('/api/auth/logout', (req, res) => {
  res.json({ success: true, message: 'Logged out successfully' });
});

// Start server
app.listen(PORT, () => {
  console.log(`🚀 Backend server running on http://localhost:${PORT}`);
  console.log(`📋 Frontend URL: ${process.env.FRONTEND_URL || 'http://localhost:8080'}`);
  console.log(`📊 Database: SQLite (academia.db)`);
});
