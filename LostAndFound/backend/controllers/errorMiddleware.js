// Re-exports the error middleware from ../middleware/errorMiddleware.js
// Kept here so the folder structure matches your VS Code explorer.
const { notFound, errorHandler } = require('../middleware/errorMiddleware');

module.exports = {
  notFound,
  errorHandler
};
