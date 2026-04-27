const express = require('express');
const router = express.Router();
const attendanceController = require('../controllers/attendanceController');
const { verifyToken, authorizeRoles } = require('../middleware/auth');

// All attendance routes require a valid token
router.use(verifyToken);

// Employee routes
router.post('/clock-in', authorizeRoles('Employee'), attendanceController.clockIn);
router.post('/clock-out', authorizeRoles('Employee'), attendanceController.clockOut);
router.get('/today', authorizeRoles('Employee'), attendanceController.getTodayStatus);
router.get('/my-history', authorizeRoles('Employee'), attendanceController.getMyHistory);

// HR/Admin routes
router.get('/all', authorizeRoles('HR', 'Admin'), attendanceController.getAllAttendance);

module.exports = router;
