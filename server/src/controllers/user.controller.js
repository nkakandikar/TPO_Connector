const User = require('../models/User');
const SavedSearch = require('../models/SavedSearch');

async function getProfile(req, res, next) {
  try {
    const user = await User.findById(req.user.userId);
    if (!user) {
      return res.status(404).json({ success: false, error: 'User not found' });
    }
    res.json({ success: true, data: user });
  } catch (err) {
    next(err);
  }
}

async function updatePreferences(req, res, next) {
  try {
    const { locations, branches, categories } = req.body;
    const update = {};
    if (locations) update['preferences.locations'] = locations;
    if (branches) update['preferences.branches'] = branches;
    if (categories) update['preferences.categories'] = categories;

    const user = await User.findByIdAndUpdate(req.user.userId, update, { new: true });
    res.json({ success: true, data: user });
  } catch (err) {
    next(err);
  }
}

async function getSavedSearches(req, res, next) {
  try {
    const searches = await SavedSearch.find({ userId: req.user.userId }).sort({ createdAt: -1 });
    res.json({ success: true, data: searches });
  } catch (err) {
    next(err);
  }
}

async function createSavedSearch(req, res, next) {
  try {
    const search = await SavedSearch.create({
      userId: req.user.userId,
      name: req.body.name,
      filters: req.body.filters || {},
    });
    res.status(201).json({ success: true, data: search });
  } catch (err) {
    next(err);
  }
}

async function deleteSavedSearch(req, res, next) {
  try {
    const result = await SavedSearch.findOneAndDelete({
      _id: req.params.id,
      userId: req.user.userId,
    });
    if (!result) {
      return res.status(404).json({ success: false, error: 'Saved search not found' });
    }
    res.json({ success: true, message: 'Saved search deleted' });
  } catch (err) {
    next(err);
  }
}

module.exports = { getProfile, updatePreferences, getSavedSearches, createSavedSearch, deleteSavedSearch };
