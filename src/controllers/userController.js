const User = require('../models/User');

// @desc    Get all users (Admin)
// @route   GET /api/v1/users
// @access  Private/Admin
const getUsers = async (req, res, next) => {
    try {
        const users = await User.find({});
        res.json(users);
    } catch (error) {
        next(error);
    }
};

// @desc    Get user by ID (Admin)
// @route   GET /api/v1/users/:id
// @access  Private/Admin
const getUserById = async (req, res, next) => {
    try {
        const user = await User.findById(req.params.id);

        if (user) {
            res.json(user);
        } else {
            res.status(404);
            next(new Error('User not found'));
        }
    } catch (error) {
        next(error);
    }
};

// @desc    Update user status / Block-Unblock (Admin)
// @route   PUT /api/v1/users/:id/status
// @access  Private/Admin
const updateUserStatus = async (req, res, next) => {
    try {
        const user = await User.findById(req.params.id);

        if (user) {
            user.status = req.body.status || user.status;
            const updatedUser = await user.save();
            
            if (global.io) {
                global.io.emit('userStatusUpdated', {
                    userId: updatedUser._id,
                    status: updatedUser.status,
                });
            }

            res.json(updatedUser);
        } else {
            res.status(404);
            next(new Error('User not found'));
        }
    } catch (error) {
        next(error);
    }
};

// @desc    Upload KYC documents (User)
// @route   POST /api/v1/users/kyc
// @access  Private
const uploadKYC = async (req, res, next) => {
    try {
        const user = await User.findById(req.user._id);

        if (user) {
            if (!req.file) {
                res.status(400);
                return next(new Error('Please upload a file'));
            }

            const newDoc = {
                type: req.body.type || 'ID Proof',
                url: `/uploads/${req.file.filename}`,
                status: 'pending',
            };

            user.documents.push(newDoc);
            user.verificationStatus = 'pending';
            await user.save();

            // Notify Admin via Socket.io
            if (global.io) {
                global.io.emit('newKYC', {
                    userId: user._id,
                    name: user.name,
                });
            }

            res.status(201).json({
                message: 'Document uploaded successfully',
                documents: user.documents,
            });
        } else {
            res.status(404);
            next(new Error('User not found'));
        }
    } catch (error) {
        next(error);
    }
};

// @desc    Review KYC (Admin)
// @route   PUT /api/v1/users/:id/kyc-review
// @access  Private/Admin
const reviewKYC = async (req, res, next) => {
    const { status, reason } = req.body; // status: 'approved' | 'rejected'

    try {
        const user = await User.findById(req.params.id);

        if (user) {
            user.verificationStatus = status;
            if (status === 'approved') {
                user.verified = true;
                // update all pending docs to approved
                user.documents = user.documents.map((doc) => ({
                    ...doc,
                    status: 'approved',
                }));
            } else {
                user.verified = false;
                // Add reason if needed (can be sent in notification)
            }

            await user.save();

            // Notify User via Socket.io
            if (global.io) {
                global.io.to(user._id.toString()).emit('kycUpdate', {
                    status,
                    reason,
                });
            }

            res.json({ message: `KYC ${status} successfully`, user });
        } else {
            res.status(404);
            next(new Error('User not found'));
        }
    } catch (error) {
        next(error);
    }
};

module.exports = {
    getUsers,
    getUserById,
    updateUserStatus,
    uploadKYC,
    reviewKYC,
};
