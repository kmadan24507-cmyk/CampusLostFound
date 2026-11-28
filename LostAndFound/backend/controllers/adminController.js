const Item = require('../models/Item');
const Claim = require('../models/Claim');
const User = require('../models/User');

// GET /api/admin/stats - Basic portal statistics for Admin Dashboard
async function getAdminStats(req, res, next) {
  try {
    const totalItems = await Item.countDocuments();
    const lostItems = await Item.countDocuments({ type: 'Lost' });
    const foundItems = await Item.countDocuments({ type: 'Found' });
    const openItems = await Item.countDocuments({ status: 'Open' });
    const claimedItems = await Item.countDocuments({ status: 'Claimed' });
    const resolvedItems = await Item.countDocuments({ status: 'Resolved' });
    const totalClaims = await Claim.countDocuments();
    const pendingClaims = await Claim.countDocuments({ status: 'Pending' });
    const totalUsers = await User.countDocuments();

    res.status(200).json({
      success: true,
      stats: {
        totalItems,
        lostItems,
        foundItems,
        openItems,
        claimedItems,
        resolvedItems,
        totalClaims,
        pendingClaims,
        totalUsers
      }
    });
  } catch (error) {
    next(error);
  }
}

// GET /api/admin/claims - Get all claims with item and claimant details
async function getAllClaims(req, res, next) {
  try {
    const claims = await Claim.find()
      .populate('item', 'title type category location status')
      .populate('claimant', 'name email studentId')
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: claims.length,
      claims: claims
    });
  } catch (error) {
    next(error);
  }
}

// PATCH /api/admin/claims/:id - Approve or Reject a claim
async function updateClaimStatus(req, res, next) {
  try {
    const { status, adminNote } = req.body;

    if (status !== 'Approved' && status !== 'Rejected' && status !== 'Pending') {
      return res.status(400).json({
        success: false,
        message: 'Status must be Pending, Approved, or Rejected.'
      });
    }

    const claim = await Claim.findById(req.params.id);
    if (!claim) {
      return res.status(404).json({
        success: false,
        message: 'Claim not found.'
      });
    }

    claim.status = status;
    if (adminNote !== undefined) {
      claim.adminNote = adminNote.trim();
    }
    await claim.save();

    // Update the linked item status when a claim is approved
    if (status === 'Approved') {
      await Item.findByIdAndUpdate(claim.item, { status: 'Claimed' });
    }

    res.status(200).json({
      success: true,
      message: 'Claim status updated to ' + status + '.',
      claim: claim
    });
  } catch (error) {
    next(error);
  }
}

// PATCH /api/admin/items/:id/status - Update any item's status
async function updateItemStatus(req, res, next) {
  try {
    const { status } = req.body;

    if (status !== 'Open' && status !== 'Claimed' && status !== 'Resolved') {
      return res.status(400).json({
        success: false,
        message: 'Status must be Open, Claimed, or Resolved.'
      });
    }

    const item = await Item.findByIdAndUpdate(
      req.params.id,
      { status: status },
      { new: true }
    );

    if (!item) {
      return res.status(404).json({
        success: false,
        message: 'Item not found.'
      });
    }

    res.status(200).json({
      success: true,
      message: 'Item status updated to ' + status + '.',
      item: item
    });
  } catch (error) {
    next(error);
  }
}

module.exports = {
  getAdminStats,
  getAllClaims,
  updateClaimStatus,
  updateItemStatus
};
