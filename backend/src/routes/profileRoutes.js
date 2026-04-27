const express = require('express');
const router = express.Router();
const profileController = require('../controllers/profileController');
const { verifyToken } = require('../middleware/auth');
const multer = require('multer');
const path = require('path');

const storage = multer.diskStorage({
    destination: (req, file, cb) => cb(null, 'uploads/'),
    filename: (req, file, cb) => {
        // req.user logic is accessed because verifyToken runs earlier in the pipe
        cb(null, `avatar_${req.user.id}_${Date.now()}${path.extname(file.originalname)}`);
    }
});

const upload = multer({ 
    storage,
    limits: { fileSize: 5 * 1024 * 1024 }, // 5MB limit
    fileFilter: (req, file, cb) => {
        const allowedTypes = /jpeg|jpg|png|webp/;
        const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
        const mimetype = allowedTypes.test(file.mimetype);
        if (mimetype && extname) return cb(null, true);
        cb(new Error('Images only!'));
    }
});

router.use(verifyToken);

router.get('/', profileController.getProfile);
router.put('/', profileController.updateProfile);

// Image uploading logic
router.post('/upload', upload.single('avatar'), profileController.uploadImageResult);

module.exports = router;
