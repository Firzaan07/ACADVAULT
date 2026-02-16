# Academia Guardian Backend

Backend API for Academia Guardian with Google OAuth authentication support.

## Setup

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Setup Google OAuth:**
   - Go to [Google Cloud Console](https://console.cloud.google.com/)
   - Create a new project
   - Enable Google+ API
   - Create OAuth 2.0 credentials (Web application)
   - Add authorized redirect URIs: `http://localhost:3000/api/auth/google/callback`
   - Copy your Client ID and Client Secret

3. **Create `.env` file:**
   ```bash
   cp .env.example .env
   ```
   
   Update with your credentials:
   ```
   GOOGLE_CLIENT_ID=your_client_id
   GOOGLE_CLIENT_SECRET=your_client_secret
   JWT_SECRET=your_secret_key
   FRONTEND_URL=http://localhost:8080
   PORT=3000
   NODE_ENV=development
   ```

4. **Run development server:**
   ```bash
   npm run dev
   ```

   Or production:
   ```bash
   npm start
   ```

## API Endpoints

### Authentication

- **POST** `/api/auth/login` - Traditional email/password login
  ```json
  {
    "email": "admin@school.edu",
    "password": "admin123"
  }
  ```

- **GET** `/api/auth/google/url` - Get Google OAuth authorization URL
  
- **POST** `/api/auth/google/callback` - Exchange auth code for JWT token
  ```json
  {
    "code": "authorization_code_from_google"
  }
  ```

- **POST** `/api/auth/verify` - Verify JWT token
  - Header: `Authorization: Bearer <token>`

- **POST** `/api/auth/logout` - Logout user

### Health Check

- **GET** `/api/health` - Server health check

## Demo Accounts

- **Admin**: admin@school.edu / admin123
- **Faculty**: faculty@school.edu / faculty123
- **Student**: student@school.edu / student123

## Frontend Integration

The frontend connects to this backend using the `@react-oauth/google` library. See frontend README for setup instructions.

## Production Deployment

Before deploying to production:

1. Replace mock user database with real database (MongoDB, PostgreSQL, etc.)
2. Implement proper password hashing (bcrypt)
3. Add rate limiting
4. Implement token blacklist for logout
5. Add input validation and sanitization
6. Configure HTTPS
7. Update CORS settings appropriately
8. Use environment-specific configurations

## License

MIT
