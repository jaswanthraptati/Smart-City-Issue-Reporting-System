const axios = require('axios');
const fs = require('fs');
const FormData = require('form-data');

async function test() {
  try {
    const formData = new FormData();
    formData.append('status', 'Resolved');
    // Note: Node's FormData does not need hardcoded headers, it automatically adds boundary

    const res = await axios.put('http://localhost:5000/api/worker/complaints/1/status', formData, {
      headers: formData.getHeaders()
    });
    console.log("Success:", res.data);
  } catch (err) {
    console.error("Error Status:", err.response?.status);
    console.error("Error Data:", err.response?.data);
    console.error("Message:", err.message);
  }
}
test();
