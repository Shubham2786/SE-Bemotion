const express = require('express');
const router = express.Router();
const shiftController = require('../controllers/shiftController');
const { verifyToken, authorizeRoles } = require('../middleware/auth');

router.use(verifyToken);

// HR / Admin: manage shift definitions
router.post('/', authorizeRoles('HR', 'Admin'), shiftController.createShift);
router.get('/', shiftController.getAllShifts);          // all roles can view shift list
router.put('/:id', authorizeRoles('HR', 'Admin'), shiftController.updateShift);
router.delete('/:id', authorizeRoles('HR', 'Admin'), shiftController.deleteShift);

// HR: assign shifts and manage swaps
router.post('/assign', authorizeRoles('HR', 'Admin'), shiftController.assignShift);
router.get('/all-assignments', authorizeRoles('HR', 'Admin'), shiftController.getAllAssignments);
router.get('/swaps', authorizeRoles('HR', 'Admin'), shiftController.getAllSwaps);
router.patch('/swaps/:id/status', authorizeRoles('HR', 'Admin'), shiftController.updateSwapStatus);

// Employee: view own shifts and request swaps
router.get('/my', authorizeRoles('Employee'), shiftController.getMyShifts);
router.post('/swap-request', authorizeRoles('Employee'), shiftController.requestSwap);

module.exports = router;
