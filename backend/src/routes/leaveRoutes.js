const express = require('express');
const router = express.Router();
const leaveController = require('../controllers/leaveController');
const { verifyToken, authorizeRoles } = require('../middleware/auth');

router.use(verifyToken);

// Employee routes
router.post('/', authorizeRoles('Employee'), leaveController.applyLeave);
router.get('/my', authorizeRoles('Employee'), leaveController.getMyLeave);

// HR / Admin routes
router.get('/', authorizeRoles('HR', 'Admin'), leaveController.getAllLeave);
router.patch('/:id/status', authorizeRoles('HR', 'Admin'), leaveController.updateLeaveStatus);

module.exports = router;
