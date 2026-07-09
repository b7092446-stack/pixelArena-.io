const express = require('express');
const { body } = require('express-validator');
const ctrl = require('../controllers/authController');
const { protect } = require('../middleware/auth');
const { authLimiter } = require('../middleware/rateLimiter');
const validate = require('../middleware/validate');

const router = express.Router();

router.use(authLimiter);

router.post('/register', [
  body('username').isLength({ min:3, max:32 }),
  body('email').isEmail().normalizeEmail(),
  body('password').isLength({ min:8 })
], validate, ctrl.register);

router.post('/login', [
  body('email').isEmail(),
  body('password').notEmpty()
], validate, ctrl.login);

router.post('/wallet-login', ctrl.walletLogin);
router.post('/refresh', ctrl.refresh);
router.post('/logout', protect, ctrl.logout);
router.post('/forgot-password', body('email').isEmail(), validate, ctrl.forgotPassword);
router.put('/reset-password/:token', body('password').isLength({min:8}), validate, ctrl.resetPassword);
router.get('/verify-email/:token', ctrl.verifyEmail);
router.get('/verify-email', ctrl.verifyEmail);
router.get('/me', protect, ctrl.me);

module.exports = router;
