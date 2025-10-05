// Load environment variables at the very top
require('dotenv').config();

const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');

// --- Modular Imports ---
// Import configurations and the database connector
const { config } = require('./config/index');
const { connectDB } = require('./config/database');

// Import all middleware functions
const { 
  requestLogger, 
  errorHandler, 
  notFoundHandler, 
  sanitizeInput 
} = require('./middleware');

// Import all route handlers
const productRoutes = require('./routes/productRoutes');
const authRoutes = require('./routes/auth.routes');
const cartRoutes = require('./routes/cart.routes'); // <-- New Cart Routes

// --- App Initialization ---
const app = express();

// --- 1. Core Middleware (Order is important!) ---
// Enable CORS with options from your config file
app.use(cors({ origin: config.corsOrigins, credentials: true }));

// Body parsers for JSON and URL-encoded data
app.use(express.json({ limit: config.jsonLimit }));
app.use(express.urlencoded({ extended: true, limit: config.jsonLimit }));

// Sanitize user input to prevent XSS attacks
app.use(sanitizeInput);

// Log incoming requests
app.use(requestLogger);


// --- 2. API Routes ---
const apiRouter = express.Router();
app.use('/api/v1', apiRouter); // Set a base path for all v1 routes

apiRouter.use('/products', productRoutes);
apiRouter.use('/auth', authRoutes);
apiRouter.use('/cart', cartRoutes);


// --- 3. Health Check & Root Endpoints ---
app.get('/health', (req, res) => {
    res.status(200).json({ status: 'OK', timestamp: new Date().toISOString() });
});
app.get('/', (req, res) => {
    res.json({ message: 'Smart Grocery Basket API is running.' });
});


// --- 4. Error Handling Middleware (Must be last!) ---
// Handle requests to undefined routes
app.use(notFoundHandler);

// Handle all other errors thrown in the application
app.use(errorHandler);


// --- 5. Server Startup and Graceful Shutdown ---
// This excellent logic from your original file is preserved.
const startServer = async () => {
    try {
        await connectDB(); // Use the imported database connector
        
        const server = app.listen(config.port, () => {
            console.log(`🚀 Server running in ${config.nodeEnv} mode on port ${config.port}`);
        });
        
        server.on('error', (error) => {
            console.error('❌ Server error:', error);
            process.exit(1);
        });
        
    } catch (error) {
        console.error('❌ Failed to start server:', error.message);
        process.exit(1);
    }
};

const gracefulShutdown = (signal) => {
    console.log(`\n🛑 Received ${signal}. Shutting down gracefully...`);
    mongoose.connection.close(() => {
        console.log('📦 MongoDB connection closed.');
        process.exit(0);
    });
};

// Listen for termination signals
process.on('SIGINT', () => gracefulShutdown('SIGINT'));
process.on('SIGTERM', () => gracefulShutdown('SIGTERM'));

// Handle critical process errors
process.on('uncaughtException', (error) => {
    console.error('❌ Uncaught Exception:', error);
    process.exit(1);
});
process.on('unhandledRejection', (reason, promise) => {
    console.error('❌ Unhandled Rejection at:', promise, 'reason:', reason);
    process.exit(1);
});

// Initialize the application
startServer();