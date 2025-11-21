// server.js

// 1. Initialize Datadog Tracer FIRST
// This line must come before importing any instrumented modules (like 'express' or 'axios')
const tracer = require('dd-trace').init({
    env: process.env.NODE_ENV || 'dev',
    version:process.env.npm_package_version || '1.0.0'
});

const express = require('express');
const axios = require('axios');

const app = express();
// Heroku dynamically assigns the port
const PORT = process.env.PORT || 3000; 

// A simple health check route
app.get('/', (req, res) => {
  res.send('Node.js app is running and instrumented!');
});

// A route that makes an external HTTP request
app.get('/make-request', async (req, res) => {
  try {
    // The axios request is automatically traced by Datadog's automatic instrumentation
    const response = await axios.get('https://jsonplaceholder.typicode.com/posts/1');
    
    // This will appear as a 'span' under the main '/make-request' trace
    console.log('External request successful'); 

    res.json({ 
      message: 'External request made and tracked by Datadog APM!', 
      data: response.data 
    });
  } catch (error) {
    console.error('Error making external request:', error.message);
    res.status(500).json({ error: 'Failed to make external request' });
  }
});

app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});