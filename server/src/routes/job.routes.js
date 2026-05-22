const { Router } = require('express');
const jobController = require('../controllers/job.controller');
const { authenticate } = require('../middleware/auth');

const router = Router();

router.use(authenticate);

router.get('/', jobController.listJobs);
router.get('/stats', jobController.getStats);
router.get('/:id', jobController.getJob);

module.exports = router;
