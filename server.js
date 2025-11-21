// server.js

// 1. Initialize Datadog Tracer FIRST
const tracer = require('dd-trace').init(); // Leave this at the top

const express = require('express');
const axios = require('axios');
const winston = require('winston'); // Import winston

const app = express();
const PORT = process.env.PORT || 3000; 

// --- Configure Winston Logger ---
const logger = winston.createLogger({
  level: 'info',
  format: winston.format.json(), // Crucial: Use JSON format for Datadog
  transports: [
    new winston.transports.Console()
  ],
});
// --------------------------------

// A simple health check route
app.get('/', (req, res) => {
  // Use the new logger
  logger.info('Root path accessed');
  res.send('Node.js app is running and instrumented!');
});

// A route that makes an external HTTP request
app.get('/make-request', async (req, res) => {
  // Log the start of the request. This log will contain the Trace and Span IDs.
  logger.info('Starting external request process', { endpoint: '/make-request' });

  try {
    const response = await axios.get('https://jsonplaceholder.typicode.com/posts/1');
    
    // Log success within the trace context
    logger.info('External request successful', { status: response.status });

    res.json({ 
      message: 'External request made and tracked by Datadog APM!', 
      data: response.data 
    });
  } catch (error) {
    // Log the error
    logger.error('Error making external request', { error: error.message });
    res.status(500).json({ error: 'Failed to make external request' });
  }
});

app.listen(PORT, () => {
  logger.info(`Server is running on port ${PORT}`);
});