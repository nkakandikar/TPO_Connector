const { Router } = require('express');
const userController = require('../controllers/user.controller');
const { authenticate } = require('../middleware/auth');

const router = Router();

router.use(authenticate);

router.get('/me', userController.getProfile);
router.put('/me/preferences', userController.updatePreferences);
router.get('/saved-searches', userController.getSavedSearches);
router.post('/saved-searches', userController.createSavedSearch);
router.delete('/saved-searches/:id', userController.deleteSavedSearch);

module.exports = router;
