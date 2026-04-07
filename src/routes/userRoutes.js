const express = require('express');
const router = express.Router();
const {
    getUsers,
    getUserById,
    updateUserStatus,
    uploadKYC,
    reviewKYC,
} = require('../controllers/userController');
const { protect, authorize } = require('../middlewares/auth');
const upload = require('../middlewares/upload');

router.get('/', protect, authorize('admin'), getUsers);
router.get('/:id', protect, authorize('admin'), getUserById);
router.put('/:id/status', protect, authorize('admin'), updateUserStatus);

router.post('/kyc', protect, upload.single('document'), uploadKYC);
router.put('/:id/kyc-review', protect, authorize('admin'), reviewKYC);

module.exports = router;
