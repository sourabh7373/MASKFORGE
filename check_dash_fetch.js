const fs = require('fs');
const content = fs.readFileSync('client/src/components/ClassificationDashboard.jsx', 'utf8');
const lines = content.split('\n');
console.log('Snippet:', lines.slice(65, 80).join('\n'));
