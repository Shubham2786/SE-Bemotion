const express = require('express');
const router = express.Router();
const dashboardController = require('../controllers/dashboardController');
const { verifyToken, authorizeRoles } = require('../middleware/auth');

router.use(verifyToken);

router.get('/hr', authorizeRoles('HR', 'Admin'), dashboardController.getHRDashboard);
router.get('/employee', authorizeRoles('Employee'), dashboardController.getEmployeeDashboard);

module.exports = router;
