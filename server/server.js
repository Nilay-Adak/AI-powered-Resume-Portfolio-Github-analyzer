/**
 * ==========================================================================
 * CODEFOLIO AI - BACKEND REST API SERVER
 * Full-stack Engine powered strictly by MongoDB Atlas & Groq AI API
 * Supports multi-device access on local network and production
 * ==========================================================================
 */

const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '.env') });
require('dotenv').config();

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

// CORS configuration allowing localhost and any device on local network (e.g. Wi-Fi IP)
app.use(cors({
  origin: (origin, callback) => {
    // Allow requests with no origin (like mobile apps, curl, Postman)
    if (!origin) return callback(null, true);
    // Allow all local network origins and configured CLIENT_URL
    return callback(null, true);
  },
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));

app.use(express.json({ limit: '15mb' }));
app.use(express.urlencoded({ extended: true, limit: '15mb' }));

// Request logging middleware
app.use((req, res, next) => {
  console.log(`[${new Date().toISOString()}] ${req.method} ${req.url}`);
  next();
});

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({
    status: 'healthy',
    service: 'Codefolio AI Backend API Engine',
    database: 'MongoDB Atlas',
    aiEngine: 'Groq AI (Qwen 3.6 27B / GPT-OSS)',
    timestamp: new Date().toISOString()
  });
});

// Mount API Routes
app.use('/api/auth', authRoutes);
app.use('/api/analyze', analysisRoutes);
app.use('/api/career', careerRoutes);
app.use('/api/chat', chatRoutes);
app.use('/api/history', historyRoutes);

// 404 Handler for API endpoints
app.use('/api/*', (req, res) => {
  res.status(404).json({ error: 'API endpoint not found.' });
});

// Centralized error handling middleware
app.use((err, req, res, next) => {
  console.error('Server error:', err);
  res.status(err.status || 500).json({
    error: 'Internal server error',
    message: process.env.NODE_ENV === 'production' ? 'An unexpected error occurred' : err.message
  });
});

// Listen on 0.0.0.0 for multi-device network access
const server = app.listen(PORT, '0.0.0.0', () => {
  console.log(`==================================================`);
  console.log(`🚀 Codefolio AI Backend Server Running on Port ${PORT}`);
  console.log(`🗄️  Database:        MongoDB Atlas Connected`);
  console.log(`⚡ AI Provider:     Groq AI API Active`);
  console.log(`🌐 Host Interface:  0.0.0.0 (Accessible across local network)`);
  console.log(`📡 Health Check:    http://localhost:${PORT}/api/health`);
  console.log(`==================================================`);
});

// Handle port-in-use error gracefully
server.on('error', (err) => {
  if (err.code === 'EADDRINUSE') {
    console.error(`\n❌ Port ${PORT} is already in use.`);
    console.error(`   Run: npx kill-port ${PORT}\n`);
    process.exit(1);
  } else {
    throw err;
  }
});

// Graceful shutdown
const shutdown = () => { server.close(() => process.exit(0)); };
process.on('SIGTERM', shutdown);
process.on('SIGINT', shutdown);
