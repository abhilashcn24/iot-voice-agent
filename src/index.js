require('dotenv').config(); // Trigger nodemon restart 3
const express = require('express');
const http = require('http');
const logger = require('./utils/logger');
const errorHandler = require('./middleware/errorHandler');

const emergencyRoutes = require('./routes/emergency');
const twimlRoutes = require('./routes/twiml');
const setupWebSocketBridge = require('./websocket/bridge');

const app = express();
const server = http.createServer(app);

const path = require('path');

// Middleware
app.use(express.json());
app.use(express.static(path.join(__dirname, '../public')));

// Routes
app.use('/trigger-emergency', emergencyRoutes);
app.use('/twiml', twimlRoutes);

// Error Handling
app.use(errorHandler);

// WebSocket Bridge setup (attaches to HTTP server)
setupWebSocketBridge(server);

// Start Server
const PORT = process.env.PORT || 3000;
server.listen(PORT, () => {
  logger.info(`Server is running on port ${PORT}`);
});
