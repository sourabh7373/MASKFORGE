const axios = require('axios');
const FormData = require('form-data');

const PYTHON_ENGINE_URL = process.env.PYTHON_ENGINE_URL || 'http://localhost:8000';
const INTERNAL_API_KEY = process.env.PYTHON_INTERNAL_API_KEY || 'maskforge_internal_secret_key_2026';

async function callPythonLoadAndProfile(fileBuffer, fileName, datasetName) {
  try {
    const form = new FormData();
    form.append('file', fileBuffer, { filename: fileName });
    if (datasetName) {
      form.append('dataset_name', datasetName);
    }

    const response = await axios.post(`${PYTHON_ENGINE_URL}/api/v1/python/load-and-profile`, form, {
      headers: {
        ...form.getHeaders(),
        'x-internal-api-key': INTERNAL_API_KEY
      },
      timeout: 30000
    });

    return response.data;
  } catch (error) {
    console.error('Python engine communication error:', error.response?.data || error.message);
    throw new Error(error.response?.data?.detail || error.message || 'Python processing service unavailable');
  }
}

async function callPythonTransform(fileBuffer, fileName, rules) {
  try {
    const form = new FormData();
    form.append('file', fileBuffer, { filename: fileName });
    form.append('rules', JSON.stringify(rules || {}));

    const response = await axios.post(`${PYTHON_ENGINE_URL}/api/v1/python/transform`, form, {
      headers: {
        ...form.getHeaders(),
        'x-internal-api-key': INTERNAL_API_KEY
      },
      timeout: 30000
    });

    return response.data;
  } catch (error) {
    console.error('Python engine transformation error:', error.response?.data || error.message);
    throw new Error(error.response?.data?.detail || error.message || 'Python processing service unavailable');
  }
}

module.exports = {
  callPythonLoadAndProfile,
  callPythonTransform
};
