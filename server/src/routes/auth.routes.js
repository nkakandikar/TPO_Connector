const { Router } = require('express');
const authController = require('../controllers/auth.controller');
const { validate, loginSchema } = require('../validators/auth.validator');
const { authLimiter } = require('../middleware/rateLimiter');

const router = Router();

router.post('/login', authLimiter, validate(loginSchema), authController.login);

module.exports = router;
