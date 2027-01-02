const { authenticate } = require('./middleware/auth');
const httpMocks = require('node-mocks-http');

async function test() {
  const req = httpMocks.createRequest({
    headers: {
      'authorization': 'Bearer invalid-token'
    }
  });
  const res = httpMocks.createResponse();
  
  try {
    await authenticate(req, res, () => { console.log('next called'); });
    console.log('Response status:', res.statusCode);
    console.log('Response body:', res._getData());
  } catch (err) {
    console.log('Caught error:', err);
  }
}
test();
