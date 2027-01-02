const { authenticate } = require('./middleware/auth');
const EventEmitter = require('events');

async function test() {
  const req = {
    headers: {
      'authorization': 'Bearer invalid-token'
    }
  };
  const res = {
    status: (code) => {
      res.statusCode = code;
      return res;
    },
    json: (data) => {
      res.body = data;
      console.log('Status:', res.statusCode);
      console.log('Body:', JSON.stringify(res.body, null, 2));
    }
  };
  
  try {
    await authenticate(req, res, () => { console.log('next called'); });
  } catch (err) {
    console.log('Caught error:', err);
  }
}
test();
