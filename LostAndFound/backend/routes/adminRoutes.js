const express = require('express');
const router = express.Router();
const { requireAdmin } = require('../middleware/authMiddleware');
const {
  getAdminStats,
  getAllClaims,
  updateClaimStatus,
  updateItemStatus
} = require('../controllers/adminController');

router.get('/stats', requireAdmin, getAdminStats);
router.get('/claims', requireAdmin, getAllClaims);
router.patch('/claims/:id', requireAdmin, updateClaimStatus);
router.patch('/items/:id/status', requireAdmin, updateItemStatus);

module.exports = router;
