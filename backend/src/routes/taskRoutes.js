const express = require('express');
const router = express.Router();
const taskController = require('../controllers/taskController');
const { verifyToken, authorizeRoles } = require('../middleware/auth');

router.use(verifyToken);

// HR/Admin: manage all tasks
router.post('/', authorizeRoles('HR', 'Admin'), taskController.createTask);
router.get('/', authorizeRoles('HR', 'Admin'), taskController.getAllTasks);
router.delete('/:id', authorizeRoles('HR', 'Admin'), taskController.deleteTask);

// Employee: view and submit own tasks
router.get('/my', authorizeRoles('Employee'), taskController.getMyTasks);
router.post('/:id/submit', authorizeRoles('Employee'), taskController.submitTask);

module.exports = router;
