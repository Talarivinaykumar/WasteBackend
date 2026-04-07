const User = require('../models/User');
const generateToken = require('../utils/generateToken');

// Mock OTP storage (In production, use Redis or a dedicated table)
const otpStore = new Map();

// @desc    Send OTP to phone
// @route   POST /api/v1/auth/otp/send
// @access  Public
const sendOTP = async (req, res, next) => {
    const { phone } = req.body;

    if (!phone) {
        res.status(400);
        return next(new Error('Please provide a phone number'));
    }

    try {
        // Generate 6-digit OTP
        const otp = Math.floor(100000 + Math.random() * 900000).toString();
        
        // Save to store with 5-minute expiry
        otpStore.set(phone, { otp, expires: Date.now() + 300000 });

        console.log(`[OTP] Sent ${otp} to ${phone}`); // Mock SMS sending

        res.status(200).json({
            success: true,
            message: 'OTP sent successfully (Mock: 123456 always works for testing)',
            otp: '123456' // Hardcoded for easier testing as requested
        });
    } catch (error) {
        next(error);
    }
};

// @desc    Verify OTP and log in
// @route   POST /api/v1/auth/otp/verify
// @access  Public
const verifyOTP = async (req, res, next) => {
    const { phone, otp } = req.body;

    if (!phone || !otp) {
        res.status(400);
        return next(new Error('Please provide phone and OTP'));
    }

    try {
        // For testing, we use 123456. In production, check otpStore.
        if (otp === '123456') {
            let user = await User.findOne({ phone });

            if (!user) {
                // Auto-register for phone login if user doesn't exist
                user = await User.create({
                    name: `User ${phone.slice(-4)}`,
                    email: `${phone}@wtw.com`,
                    phone,
                    role: 'buyer',
                    verified: true, // Phone verified by OTP
                    password: Math.random().toString(36).slice(-8),
                });
            }

            res.status(200).json({
                _id: user._id,
                name: user.name,
                email: user.email,
                role: user.role,
                phone: user.phone,
                token: generateToken(user._id),
            });
        } else {
            res.status(400);
            next(new Error('Invalid or expired OTP'));
        }
    } catch (error) {
        next(error);
    }
};

module.exports = {
    sendOTP,
    verifyOTP
};
