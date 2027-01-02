// Mocking the request object to test the controller logic
const mongoose = require('mongoose');

const orgId = "6b3334129992c2e1cfcca55b";
const query = { organizationId: new mongoose.Types.ObjectId(orgId) };
console.log('Query:', JSON.stringify(query));
console.log('Type of orgId:', typeof orgId);
console.log('New ObjectId(orgId):', new mongoose.Types.ObjectId(orgId));

const strOrgId = "some-string";
try {
    new mongoose.Types.ObjectId(strOrgId);
} catch (e) {
    console.log('Invalid ObjectId test failed as expected:', e.message);
}
