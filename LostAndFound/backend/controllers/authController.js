const bcrypt = require('bcryptjs');
const User = require('../models/User');

// POST /api/auth/register
async function registerUser(req, res, next) {
  try {
    const { name, email, password, studentId, phone } = req.body;

    // Basic input validation
    if (!name || !email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Name, email, and password are required.'
      });
    }

    if (password.length < 6) {
      return res.status(400).json({
        success: false,
        message: 'Password must be at least 6 characters long.'
      });
    }

    const existingUser = await User.findOne({ email: email.toLowerCase().trim() });
    if (existingUser) {
      return res.status(400).json({
        success: false,
        message: 'An account with this email already exists.'
      });
    }

    // Hash password before saving
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    const newUser = await User.create({
      name: name.trim(),
      email: email.toLowerCase().trim(),
      password: hashedPassword,
      studentId: studentId ? studentId.trim() : '',
      phone: phone ? phone.trim() : '',
      role: 'student'
    });

    // Save safe user details in session
    req.session.user = {
      id: newUser._id.toString(),
      name: newUser.name,
      email: newUser.email,
      studentId: newUser.studentId,
      role: newUser.role
    };

    res.status(201).json({
      success: true,
      message: 'Registration successful.',
      user: req.session.user
    });
  } catch (error) {
    next(error);
  }
}

// POST /api/auth/login
async function loginUser(req, res, next) {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Please enter both email and password.'
      });
    }

    const user = await User.findOne({ email: email.toLowerCase().trim() });
    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password.'
      });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password.'
      });
    }

    req.session.user = {
      id: user._id.toString(),
      name: user.name,
      email: user.email,
      studentId: user.studentId,
      role: user.role
    };

    res.status(200).json({
      success: true,
      message: 'Login successful.',
      user: req.session.user
    });
  } catch (error) {
    next(error);
  }
}

// POST /api/auth/logout
function logoutUser(req, res) {
  req.session.destroy(function (err) {
    if (err) {
      return res.status(500).json({
        success: false,
        message: 'Could not log out. Please try again.'
      });
    }
    res.clearCookie('connect.sid');
    res.status(200).json({
      success: true,
      message: 'Logged out successfully.'
    });
  });
}

// GET /api/auth/me
function getCurrentUser(req, res) {
  if (!req.session || !req.session.user) {
    return res.status(200).json({
      success: true,
      authenticated: false,
      user: null
    });
  }

  res.status(200).json({
    success: true,
    authenticated: true,
    user: req.session.user
  });
}

module.exports = {
  registerUser,
  loginUser,
  logoutUser,
  getCurrentUser
};
