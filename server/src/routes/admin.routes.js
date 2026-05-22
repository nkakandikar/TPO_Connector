const { Router } = require('express');
const adminController = require('../controllers/admin.controller');
const { authenticate } = require('../middleware/auth');
const { requireRole } = require('../middleware/roleGuard');
const { validate, createUserSchema } = require('../validators/auth.validator');

const router = Router();

router.use(authenticate, requireRole('admin'));

router.post('/users', validate(createUserSchema), adminController.createUser);
router.get('/users', adminController.listUsers);
router.put('/users/:id', adminController.updateUser);
router.get('/aggregation-logs', adminController.getAggregationLogs);
router.post('/aggregation/trigger', adminController.triggerAggregation);
router.get('/adapters/status', adminController.getAdapterStatus);

module.exports = router;
