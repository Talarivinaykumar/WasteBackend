const express = require('express');
const router = express.Router();
const {
    registerUser,
    authUser,
    getUserProfile,
    updateUserProfile,
    addToWishlist,
    getWishlist,
} = require('../controllers/authController');
const { sendOTP, verifyOTP } = require('../controllers/otpController');
const { protect } = require('../middlewares/auth');

router.post('/register', registerUser);
router.post('/login', authUser);
router.post('/otp/send', sendOTP);
router.post('/otp/verify', verifyOTP);
router
    .route('/profile')
    .get(protect, getUserProfile)
    .put(protect, updateUserProfile);
router.post('/wishlist', protect, addToWishlist);
router.get('/wishlist', protect, getWishlist);

module.exports = router;
