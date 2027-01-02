const fs = require('fs');
const content = fs.readFileSync('client/src/App.jsx', 'utf8');
console.log('App.jsx snippet:', content.substring(content.indexOf('orgId'), content.indexOf('orgId') + 100));
