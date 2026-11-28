const express = require('express');
const path = require('path');
const dotenv = require('dotenv');
const session = require('express-session');

const connectDB = require('./config/db');
const authRoutes = require('./routes/authRoutes');
const itemRoutes = require('./routes/itemRoutes');
const claimRoutes = require('./routes/claimRoutes');
const adminRoutes = require('./routes/adminRoutes');
const { notFound, errorHandler } = require('./middleware/errorMiddleware');

// Load environment variables from .env
dotenv.config();

// Connect to MongoDB
connectDB();

const app = express();

// Trust proxy when deployed on cloud platforms like Render
app.set('trust proxy', 1);

// Built-in Express middleware to parse JSON and URL-encoded forms
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Session and Cookie Management (Unit 4)
app.use(
  session({
    secret: process.env.SESSION_SECRET || 'sai_university_lost_found_secret',
    resave: false,
    saveUninitialized: false,
    cookie: {
      httpOnly: true,
      maxAge: 1000 * 60 * 60 * 24 // 24 hours
    }
  })
);

// Serve static frontend files and uploaded images
app.use(express.static(path.join(__dirname, '../frontend')));
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// REST API Routes
app.use('/api/auth', authRoutes);
app.use('/api/items', itemRoutes);
app.use('/api/claims', claimRoutes);
app.use('/api/admin', adminRoutes);

// Health check endpoint for testing and cloud deployment
app.get('/api/health', function (req, res) {
  res.status(200).json({
    success: true,
    message: 'Campus Lost and Found API is running.'
  });
});

// Error handling middleware for API routes
app.use('/api', notFound);
app.use(errorHandler);

const PORT = process.env.PORT || 5000;
app.listen(PORT, function () {
  console.log('Server running on http://localhost:' + PORT);
});
