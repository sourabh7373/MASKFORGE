const http = require('http');

const options = {
  hostname: 'localhost',
  port: 3000,
  path: '/api/v1/classifications',
  method: 'GET',
  headers: {
    'x-organization-id': '6b3492410dffab42707139c7',
    'Authorization': 'Bearer <token_here>' // How to get a valid token?
  }
};

// ... Wait, I cannot easily get a token. 
// Let's use the express app directly if possible, or just trust the middleware logic
// which I can inspect.
