/**
 * ==========================================================================
 * CODEFOLIO AI - BACKEND REST API SERVER
 * Full-stack Engine powered strictly by MongoDB Atlas & Groq AI API
 * ==========================================================================
 */

const path = require('path');
// Load environment variables from .env in project root or backend folder
require('dotenv').config({ path: path.join(__dirname, '../.env') });
require('dotenv').config(); // Fallback to current directory

const express = require('express');
const cors = require('cors');
const connectDB = require('./config/db');

// Route imports
const authRoutes = require('./routes/authRoutes');
const analysisRoutes = require('./routes/analysisRoutes');
const careerRoutes = require('./routes/careerRoutes');
const chatRoutes = require('./routes/chatRoutes');
const historyRoutes = require('./routes/historyRoutes');

const app = express();
const PORT = process.env.PORT || 5000;

// Connect to MongoDB Atlas
connectDB();

// Middleware
const allowedOrigins = process.env.CLIENT_URL
  ? [process.env.CLIENT_URL, 'http://localhost:5173', 'http://localhost:5000']
  : '*';
app.use(cors({
  origin: allowedOrigins,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
  credentials: true
}));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Request logging middleware
app.use((req, res, next) => {
  console.log(`[${new Date().toISOString()}] ${req.method} ${req.url}`);
  next();
});

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({
    status: 'healthy',
    service: 'Codefolio AI REST & Intelligence Engine',
    database: 'MongoDB Atlas',
    aiEngine: 'Groq AI (Llama 3.3 70B)',
    timestamp: new Date().toISOString()
  });
});

// Mount API Routes
app.use('/api/auth', authRoutes);
app.use('/api/analyze', analysisRoutes);
app.use('/api/career', careerRoutes);
app.use('/api/chat', chatRoutes);
app.use('/api/history', historyRoutes);

// Serve frontend static assets
app.use(express.static(path.join(__dirname, '../frontend')));

// Root route serves landing page
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, '../frontend/index.html'));
});

// 404 Handler for API endpoints
app.use('/api/*', (req, res) => {
  res.status(404).json({ error: 'API endpoint not found.' });
});

// Fallback for SPA routing
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, '../frontend/index.html'));
});

// Centralized error handling middleware
app.use((err, req, res, next) => {
  console.error('Server error:', err);
  res.status(err.status || 500).json({
    error: 'Internal server error',
    message: process.env.NODE_ENV === 'production' ? 'An unexpected error occurred' : err.message
  });
});

const server = app.listen(PORT, '0.0.0.0', () => {
  console.log(`==================================================`);
  console.log(`🚀 Codefolio AI Server Running on Port ${PORT}`);
  console.log(`🗄️  Database:        MongoDB Atlas Connected`);
  console.log(`⚡ AI Provider:     Groq AI API Active`);
  console.log(`🌐 Web App (UI):     http://localhost:${PORT}`);
  console.log(`📊 Dashboard:        http://localhost:${PORT}/dashboard.html`);
  console.log(`💬 AI Chat:          http://localhost:${PORT}/chat.html`);
  console.log(`📜 History:          http://localhost:${PORT}/history.html`);
  console.log(`🔐 Login:            http://localhost:${PORT}/login.html`);
  console.log(`📡 API Health Check: http://localhost:${PORT}/api/health`);
  console.log(`==================================================`);
});

// Handle port-in-use error gracefully
server.on('error', (err) => {
  if (err.code === 'EADDRINUSE') {
    console.error(`\n❌ Port ${PORT} is already in use.`);
    console.error(`   Run this to free it: npx kill-port ${PORT}\n`);
    process.exit(1);
  } else {
    throw err;
  }
});

// Graceful shutdown
const shutdown = () => { server.close(() => process.exit(0)); };
process.on('SIGTERM', shutdown);
process.on('SIGINT', shutdown);
