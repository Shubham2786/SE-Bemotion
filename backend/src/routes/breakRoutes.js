const express = require('express');
const router = express.Router();
const breakController = require('../controllers/breakController');
const { verifyToken, authorizeRoles } = require('../middleware/auth');

// All break routes require a signed-in Employee
router.use(verifyToken, authorizeRoles('Employee'));

router.post('/start', breakController.startBreak);
router.post('/end', breakController.endBreak);
router.get('/today', breakController.getTodayBreaks);

module.exports = router;
