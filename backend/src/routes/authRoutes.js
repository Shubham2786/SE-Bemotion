const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');
const { verifyToken, authorizeRoles } = require('../middleware/auth');

// Public route
router.post('/login', authController.login);

// Protected Admin route for employee creation
router.post('/register', verifyToken, authorizeRoles('Admin'), authController.register);

module.exports = router;
