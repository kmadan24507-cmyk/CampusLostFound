const Claim = require('../models/Claim');
const Item = require('../models/Item');

// POST /api/claims - Submit a new claim for an item
async function createClaim(req, res, next) {
  try {
    const { itemId, proofDescription, contactInfo } = req.body;

    if (!itemId || !proofDescription || !contactInfo) {
      return res.status(400).json({
        success: false,
        message: 'Item ID, proof description, and contact information are required.'
      });
    }

    const item = await Item.findById(itemId);
    if (!item) {
      return res.status(404).json({
        success: false,
        message: 'Item not found.'
      });
    }

    if (item.status === 'Resolved') {
      return res.status(400).json({
        success: false,
        message: 'This item has already been resolved.'
      });
    }

    // Prevent duplicate pending claim by the same user for the same item
    const existingClaim = await Claim.findOne({
      item: itemId,
      claimant: req.session.user.id,
      status: 'Pending'
    });

    if (existingClaim) {
      return res.status(400).json({
        success: false,
        message: 'You already have a pending claim for this item.'
      });
    }

    const claim = await Claim.create({
      item: itemId,
      claimant: req.session.user.id,
      proofDescription: proofDescription.trim(),
      contactInfo: contactInfo.trim(),
      status: 'Pending'
    });

    res.status(201).json({
      success: true,
      message: 'Claim submitted successfully. An admin will review it shortly.',
      claim: claim
    });
  } catch (error) {
    next(error);
  }
}

// GET /api/claims/my - Get claims submitted by the logged-in user
async function getMyClaims(req, res, next) {
  try {
    const claims = await Claim.find({ claimant: req.session.user.id })
      .populate('item', 'title type category location status date')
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

// DELETE /api/claims/:id - Cancel a pending claim (owner or admin)
async function deleteClaim(req, res, next) {
  try {
    const claim = await Claim.findById(req.params.id);
    if (!claim) {
      return res.status(404).json({
        success: false,
        message: 'Claim not found.'
      });
    }

    const isOwner = claim.claimant.toString() === req.session.user.id;
    const isAdmin = req.session.user.role === 'admin';

    if (!isOwner && !isAdmin) {
      return res.status(403).json({
        success: false,
        message: 'You are not allowed to delete this claim.'
      });
    }

    await claim.deleteOne();

    res.status(200).json({
      success: true,
      message: 'Claim removed successfully.'
    });
  } catch (error) {
    next(error);
  }
}

module.exports = {
  createClaim,
  getMyClaims,
  deleteClaim
};
