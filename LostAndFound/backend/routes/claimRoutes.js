const express = require('express');
const router = express.Router();
const { requireAuth } = require('../middleware/authMiddleware');
const {
  createClaim,
  getMyClaims,
  deleteClaim
} = require('../controllers/claimController');

router.post('/', requireAuth, createClaim);
router.get('/my', requireAuth, getMyClaims);
router.delete('/:id', requireAuth, deleteClaim);

module.exports = router;
