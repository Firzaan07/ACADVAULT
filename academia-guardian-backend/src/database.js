import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const dbPath = path.join(__dirname, 'academia.json');

// JSON-based simple database
class SimpleDatabase {
  constructor() {
    this.data = {
      users: [],
      admins: [],
      faculty: [],
      students: [],
      activityLogs: [],
    };
    this.load();
  }

  load() {
    try {
      if (fs.existsSync(dbPath)) {
        const content = fs.readFileSync(dbPath, 'utf-8');
        this.data = JSON.parse(content);

        // Ensure new collections exist even for older DB files
        if (!this.data.activityLogs) {
          this.data.activityLogs = [];
        }
      }
    } catch (error) {
      console.log('Database file not found, creating new one');
    }
  }

  save() {
    fs.writeFileSync(dbPath, JSON.stringify(this.data, null, 2));
  }
}

const database = new SimpleDatabase();

export function initializeDatabase() {
  console.log('✅ Database initialized successfully (JSON-based)');
}

export function generateId() {
  return `${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
}

// User operations
export const userDb = {
  findByEmail: (email) => {
    return database.data.users.find(u => u.email === email);
  },

  findByGoogleId: (googleId) => {
    return database.data.users.find(u => u.googleId === googleId);
  },

  findById: (id) => {
    return database.data.users.find(u => u.id === id);
  },

  create: (email, googleId, role) => {
    const id = generateId();
    database.data.users.push({
      id,
      email,
      googleId,
      role,
      createdAt: new Date().toISOString(),
    });
    database.save();
    return id;
  },
};

// Admin operations
export const adminDb = {
  findById: (id) => {
    return database.data.admins.find(a => a.id === id);
  },

  findByUserId: (userId) => {
    return database.data.admins.find(a => a.userId === userId);
  },

  create: (userId, fullName, organizationName) => {
    const id = generateId();
    database.data.admins.push({
      id,
      userId,
      fullName,
      organizationName,
      createdAt: new Date().toISOString(),
    });
    database.save();
    return id;
  },

  getAll: () => {
    return database.data.admins.map(admin => {
      const user = userDb.findById(admin.userId);
      return { ...admin, email: user?.email || 'N/A' };
    });
  },
};

// Faculty operations
export const facultyDb = {
  findById: (id) => {
    const faculty = database.data.faculty.find(f => f.id === id);
    if (faculty) {
      const user = userDb.findById(faculty.userId);
      return { ...faculty, email: user?.email || 'N/A' };
    }
    return null;
  },

  findByUserId: (userId) => {
    return database.data.faculty.find(f => f.userId === userId);
  },

  create: (userId, fullName, department, employeeId) => {
    const id = generateId();
    database.data.faculty.push({
      id,
      userId,
      fullName,
      department,
      employeeId,
      createdAt: new Date().toISOString(),
    });
    database.save();
    return id;
  },

  getAll: () => {
    return database.data.faculty.map(fac => {
      const user = userDb.findById(fac.userId);
      return { ...fac, email: user?.email || 'N/A' };
    });
  },

  getByDepartment: (department) => {
    return database.data.faculty
      .filter(f => f.department === department)
      .map(fac => {
        const user = userDb.findById(fac.userId);
        return { ...fac, email: user?.email || 'N/A' };
      });
  },
};

// Student operations
export const studentDb = {
  findById: (id) => {
    const student = database.data.students.find(s => s.id === id);
    if (student) {
      const user = userDb.findById(student.userId);
      const faculty = student.assignedFacultyId
        ? facultyDb.findById(student.assignedFacultyId)
        : null;
      return {
        ...student,
        email: user?.email || 'N/A',
        facultyName: faculty?.fullName || null,
        facultyEmail: faculty?.email || null,
        facultyDepartment: faculty?.department || null,
      };
    }
    return null;
  },

  findByUserId: (userId) => {
    return database.data.students.find(s => s.userId === userId);
  },

  create: (userId, fullName, department, studentId, academicYear) => {
    const id = generateId();
    database.data.students.push({
      id,
      userId,
      fullName,
      department,
      studentId,
      academicYear,
      assignedFacultyId: null,
      createdAt: new Date().toISOString(),
    });
    database.save();
    return id;
  },

  getAll: () => {
    return database.data.students.map(student => {
      const user = userDb.findById(student.userId);
      const faculty = student.assignedFacultyId
        ? facultyDb.findById(student.assignedFacultyId)
        : null;
      return {
        ...student,
        email: user?.email || 'N/A',
        facultyName: faculty?.fullName || null,
        facultyEmail: faculty?.email || null,
        facultyDepartment: faculty?.department || null,
      };
    });
  },

  getByDepartment: (department) => {
    return database.data.students
      .filter(s => s.department === department)
      .map(student => {
        const user = userDb.findById(student.userId);
        const faculty = student.assignedFacultyId
          ? facultyDb.findById(student.assignedFacultyId)
          : null;
        return {
          ...student,
          email: user?.email || 'N/A',
          facultyName: faculty?.fullName || null,
          facultyEmail: faculty?.email || null,
          facultyDepartment: faculty?.department || null,
        };
      });
  },

  getByFacultyId: (facultyId) => {
    return database.data.students
      .filter(s => s.assignedFacultyId === facultyId)
      .map(student => {
        const user = userDb.findById(student.userId);
        return { ...student, email: user?.email || 'N/A' };
      });
  },

  assignToFaculty: (studentId, facultyId) => {
    const student = database.data.students.find(s => s.id === studentId);
    if (student) {
      student.assignedFacultyId = facultyId;
      database.save();
    }
  },

  removeFromFaculty: (studentId) => {
    const student = database.data.students.find(s => s.id === studentId);
    if (student) {
      student.assignedFacultyId = null;
      database.save();
    }
  },
};

// Activity log operations
export const activityLogDb = {
  add: ({ userId, userName, userRole, action, description, targetType, targetId }) => {
    const id = generateId();
    const timestamp = new Date().toISOString();

    database.data.activityLogs.push({
      id,
      userId,
      userName,
      userRole,
      action,
      description,
      timestamp,
      targetType,
      targetId,
    });

    database.save();
    return id;
  },

  getAll: () => {
    // Return logs in reverse chronological order
    return [...database.data.activityLogs].sort((a, b) => {
      return new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime();
    });
  },
};

export default database;
