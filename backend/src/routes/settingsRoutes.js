const express = require('express');
const router = express.Router();
const settingsController = require('../controllers/settingsController');
const { verifyToken, authorizeRoles } = require('../middleware/auth');

router.use(verifyToken);

// All roles can view settings (backend needs it too, but UI might use it)
router.get('/default-shift', settingsController.getDefaultShift);

// Only HR/Admin can update settings
router.put('/default-shift', authorizeRoles('Admin', 'HR'), settingsController.updateDefaultShift);

module.exports = router;
