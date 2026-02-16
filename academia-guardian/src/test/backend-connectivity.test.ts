import axios from 'axios';

const BACKEND_URL = 'http://localhost:3000';

// Test backend connectivity
async function testBackendConnection() {
  try {
    console.log('Testing backend connection...');
    
    // Test health check
    const healthResponse = await axios.get(`${BACKEND_URL}/health`);
    console.log('✅ Health check:', healthResponse.data);
    
    // Test login
    const loginResponse = await axios.post(`${BACKEND_URL}/api/auth/login`, {
      email: 'student@school.edu',
      password: 'student123'
    });
    console.log('✅ Login successful:', {
      user: loginResponse.data.user,
      token: loginResponse.data.token?.substring(0, 20) + '...'
    });
    
    console.log('\n✅ All tests passed! Backend connectivity is working.');
    return true;
  } catch (error) {
    console.error('❌ Error testing backend:', error.message);
    return false;
  }
}

testBackendConnection();
