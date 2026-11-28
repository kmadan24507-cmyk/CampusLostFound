const Item = require('../models/Item');

// GET /api/items - Get all items with optional search, filters, and date sorting
async function getItems(req, res, next) {
  try {
    const { keyword, category, location, type, status, sort } = req.query;
    const filter = {};

    if (category && category !== 'All') {
      filter.category = category;
    }

    if (location && location !== 'All') {
      filter.location = location;
    }

    if (type && type !== 'All') {
      filter.type = type;
    }

    if (status && status !== 'All') {
      filter.status = status;
    }

    if (keyword && keyword.trim() !== '') {
      const searchRegex = new RegExp(keyword.trim(), 'i');
      filter.$or = [
        { title: searchRegex },
        { description: searchRegex },
        { location: searchRegex }
      ];
    }

    // Custom Feature: Date Sorting (newest or oldest)
    let sortOption = { createdAt: -1 };
    if (sort === 'date_asc') {
      sortOption = { date: 1 };
    } else if (sort === 'date_desc') {
      sortOption = { date: -1 };
    }

    const items = await Item.find(filter)
      .populate('reportedBy', 'name email studentId')
      .sort(sortOption);

    res.status(200).json({
      success: true,
      count: items.length,
      items: items
    });
  } catch (error) {
    next(error);
  }
}

// GET /api/items/my - Get items reported by the logged-in user
async function getMyItems(req, res, next) {
  try {
    const items = await Item.find({ reportedBy: req.session.user.id }).sort({ createdAt: -1 });
    res.status(200).json({
      success: true,
      count: items.length,
      items: items
    });
  } catch (error) {
    next(error);
  }
}

// GET /api/items/:id - Get a single item by ID
async function getItemById(req, res, next) {
  try {
    const item = await Item.findById(req.params.id).populate('reportedBy', 'name email studentId');
    if (!item) {
      return res.status(404).json({
        success: false,
        message: 'Item not found.'
      });
    }

    res.status(200).json({
      success: true,
      item: item
    });
  } catch (error) {
    next(error);
  }
}

// POST /api/items - Report a new Lost or Found item
async function createItem(req, res, next) {
  try {
    const { title, type, category, description, location, date } = req.body;

    if (!title || !type || !category || !description || !location || !date) {
      return res.status(400).json({
        success: false,
        message: 'Please fill in all required item fields.'
      });
    }

    let imageUrl = '';
    if (req.file) {
      imageUrl = '/uploads/' + req.file.filename;
    }

    // Custom Feature: Duplicate / Potential Match Alert
    // Check if an open item with the same category and similar keyword already exists
    const oppositeType = type === 'Lost' ? 'Found' : 'Lost';
    const words = title.trim().split(' ');
    const mainWord = words[0];
    const potentialMatches = await Item.find({
      status: 'Open',
      category: category,
      $or: [
        { type: oppositeType },
        { title: new RegExp(mainWord, 'i') }
      ]
    }).limit(3);

    const newItem = await Item.create({
      title: title.trim(),
      type: type,
      category: category,
      description: description.trim(),
      location: location.trim(),
      date: new Date(date),
      imageUrl: imageUrl,
      status: 'Open',
      reportedBy: req.session.user.id
    });

    res.status(201).json({
      success: true,
      message: type + ' item reported successfully.',
      item: newItem,
      potentialMatches: potentialMatches
    });
  } catch (error) {
    next(error);
  }
}

// PUT /api/items/:id - Update an item (owner or admin only)
async function updateItem(req, res, next) {
  try {
    const item = await Item.findById(req.params.id);
    if (!item) {
      return res.status(404).json({
        success: false,
        message: 'Item not found.'
      });
    }

    const isOwner = item.reportedBy.toString() === req.session.user.id;
    const isAdmin = req.session.user.role === 'admin';

    if (!isOwner && !isAdmin) {
      return res.status(403).json({
        success: false,
        message: 'You are not allowed to edit this item.'
      });
    }

    const { title, category, description, location, date, status } = req.body;

    if (title) item.title = title.trim();
    if (category) item.category = category;
    if (description) item.description = description.trim();
    if (location) item.location = location.trim();
    if (date) item.date = new Date(date);
    if (status) item.status = status;

    const updatedItem = await item.save();

    res.status(200).json({
      success: true,
      message: 'Item updated successfully.',
      item: updatedItem
    });
  } catch (error) {
    next(error);
  }
}

// DELETE /api/items/:id - Delete an item (owner or admin only)
async function deleteItem(req, res, next) {
  try {
    const item = await Item.findById(req.params.id);
    if (!item) {
      return res.status(404).json({
        success: false,
        message: 'Item not found.'
      });
    }

    const isOwner = item.reportedBy.toString() === req.session.user.id;
    const isAdmin = req.session.user.role === 'admin';

    if (!isOwner && !isAdmin) {
      return res.status(403).json({
        success: false,
        message: 'You are not allowed to delete this item.'
      });
    }

    await item.deleteOne();

    res.status(200).json({
      success: true,
      message: 'Item deleted successfully.'
    });
  } catch (error) {
    next(error);
  }
}

module.exports = {
  getItems,
  getMyItems,
  getItemById,
  createItem,
  updateItem,
  deleteItem
};
