// Middleware to check if a user is logged in using Express session
function requireAuth(req, res, next) {
  if (!req.session || !req.session.user) {
    return res.status(401).json({
      success: false,
      message: 'Unauthorized. Please log in to continue.'
    });
  }
  next();
}

// Middleware to check if the logged-in user is an admin
function requireAdmin(req, res, next) {
  if (!req.session || !req.session.user) {
    return res.status(401).json({
      success: false,
      message: 'Unauthorized. Please log in first.'
    });
  }

  if (req.session.user.role !== 'admin') {
    return res.status(403).json({
      success: false,
      message: 'Forbidden. Admin access required.'
    });
  }

  next();
}

module.exports = {
  requireAuth,
  requireAdmin
};
