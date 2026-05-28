const axios = require('axios');

async function testApi() {
  try {
    const res = await axios.post('https://api.freeapi.app/api/v1/users/register', {
      username: 'testuser12345',
      email: 'testuser12345@example.com',
      password: 'password123',
      role: 'USER'
    });
    console.log('Register Success:', res.data);
  } catch (err) {
    console.error('Register Error:', err.response?.status, err.response?.data);
  }

  try {
    const res = await axios.post('https://api.freeapi.app/api/v1/users/login', {
      email: 'testuser12345@example.com',
      password: 'password123'
    });
    console.log('Login Success:', res.data);
  } catch (err) {
    console.error('Login Error:', err.response?.status, err.response?.data);
  }
}

testApi();
