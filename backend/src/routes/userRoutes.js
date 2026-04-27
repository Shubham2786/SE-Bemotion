const express = require('express');
const router = express.Router();
const userController = require('../controllers/userController');
const { verifyToken, authorizeRoles } = require('../middleware/auth');

router.use(verifyToken);

// HR and Admin can view employees to assign tasks/shifts
router.get('/', authorizeRoles('Admin', 'HR'), userController.getAllEmployees);
router.get('/:id', authorizeRoles('Admin', 'HR'), userController.getEmployeeById);

// Only Admin can modify users
router.put('/:id', authorizeRoles('Admin'), userController.updateEmployee);
router.delete('/:id', authorizeRoles('Admin'), userController.deleteEmployee);

module.exports = router;
