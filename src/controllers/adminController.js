const Order = require('../models/Order');
const Banner = require('../models/Banner');
const Notification = require('../models/Notification');
const Ad = require('../models/Ad'); // Import Ad model
const Product = require('../models/Product'); // Ensure Product is imported
const User = require('../models/User'); // Ensure User is imported
const Report = require('../models/Report'); 

// @desc    Get all stats for admin dashboard
// @route   GET /api/v1/admin/stats
// @access  Private/Admin
const getStats = async (req, res, next) => {
    try {
        const [
            totalUsers,
            totalSellers,
            totalProducts,
            pendingApprovals,
            liveListings,
            blockedListings,
            totalRevenueResult
        ] = await Promise.all([
            User.countDocuments(),
            User.countDocuments({ role: 'seller' }),
            Product.countDocuments(),
            Product.countDocuments({ status: 'pending' }),
            Product.countDocuments({ status: 'approved' }),
            Product.countDocuments({ status: 'blocked' }),
            Order.aggregate([
                { $match: { status: 'delivered' } },
                { $group: { _id: null, total: { $sum: '$amount' } } }
            ])
        ]);

        const totalRevenue = totalRevenueResult.length > 0 ? totalRevenueResult[0].total : 0;

        res.status(200).json({
            success: true,
            data: {
                totalUsers,
                totalSellers,
                totalProducts,
                pendingApprovals,
                liveListings,
                blockedListings,
                totalRevenue
            }
        });
    } catch (error) {
        next(error);
    }
};

// @desc    Get all users
// @route   GET /api/v1/admin/users
// @access  Private/Admin
const getUsers = async (req, res, next) => {
    try {
        const users = await User.find().select('-password');
        res.status(200).json({
            success: true,
            data: users
        });
    } catch (error) {
        next(error);
    }
};

// @desc    Update user (Admin)
// @route   PUT /api/v1/admin/users/:id
// @access  Private/Admin
const updateUser = async (req, res, next) => {
    try {
        const { id } = req.params;
        const { name, email, role, status, verified } = req.body;

        let user = await User.findById(id);
        if (!user) {
            res.status(404);
            return next(new Error('User not found'));
        }

        // Update fields
        if (name) user.name = name;
        if (email) user.email = email;
        if (role) user.role = role;
        if (status) user.status = status;
        if (verified !== undefined) user.verified = verified;

        await user.save();

        res.status(200).json({
            success: true,
            data: user
        });
    } catch (error) {
        next(error);
    }
};

// @desc    Delete user (Admin)
// @route   DELETE /api/v1/admin/users/:id
// @access  Private/Admin
const deleteUser = async (req, res, next) => {
    try {
        const { id } = req.params;

        const user = await User.findByIdAndDelete(id);
        if (!user) {
            res.status(404);
            return next(new Error('User not found'));
        }

        res.status(200).json({
            success: true,
            message: 'User deleted successfully',
            data: user
        });
    } catch (error) {
        next(error);
    }
};

// @desc    Get all campaigns (Ads)
// @route   GET /api/v1/admin/ads
// @access  Private/Admin
const getAds = async (req, res, next) => {
    try {
        const ads = await Ad.find().sort('-createdAt');
        res.status(200).json({
            success: true,
            data: ads
        });
    } catch (error) {
        next(error);
    }
};

// @desc    Create ad campaign
// @route   POST /api/v1/admin/ads
// @access  Private/Admin
const createAd = async (req, res, next) => {
    try {
        const ad = await Ad.create(req.body);
        res.status(201).json({ success: true, data: ad });
    } catch (error) {
        next(error);
    }
};

// @desc    Update ad campaign
// @route   PUT /api/v1/admin/ads/:id
// @access  Private/Admin
const updateAd = async (req, res, next) => {
    try {
        const ad = await Ad.findByIdAndUpdate(req.params.id, req.body, { new: true });
        
        if (!ad) {
            res.status(404);
            return next(new Error('Ad campaign not found'));
        }

        // Real-time Sync
        if (global.io) {
            global.io.emit('adUpdated', ad);
        }

        res.status(200).json({
            success: true,
            data: ad
        });
    } catch (error) {
        next(error);
    }
};

// @desc    Delete ad campaign
// @route   DELETE /api/v1/admin/ads/:id
// @access  Private/Admin
const deleteAd = async (req, res, next) => {
    try {
        await Ad.findByIdAndDelete(req.params.id);
        
        // Real-time Sync
        if (global.io) {
            global.io.emit('adDeleted', { id: req.params.id });
        }

        res.status(200).json({ success: true, data: {} });
    } catch (error) {
        next(error);
    }
};

// @desc    Get all products for management (Pending/Approved)
// @route   GET /api/v1/admin/products
// @access  Private/Admin
const getProductsAdmin = async (req, res, next) => {
    try {
        const products = await Product.find()
            .populate('sellerId', 'name email')
            .sort('-createdAt');
        res.status(200).json({ success: true, count: products.length, data: products });
    } catch (error) {
        next(error);
    }
};

// @desc    Create a product as Admin
// @route   POST /api/v1/admin/products
// @access  Private/Admin
const createProductAdmin = async (req, res, next) => {
    try {
        // Ensure admin or a default system user is the seller
        // In this case, we'll use the current admin's ID if not provided
        if (!req.body.sellerId) {
            req.body.sellerId = req.user.id;
        }
        
        const product = await Product.create(req.body);
        res.status(201).json({ success: true, data: product });
    } catch (error) {
        next(error);
    }
};

// @desc    Update any product as Admin
// @route   PUT /api/v1/admin/products/:id
// @access  Private/Admin
const updateProductAdmin = async (req, res, next) => {
    try {
        let product = await Product.findById(req.params.id);
        
        if (!product) {
            return next(new Error(`Product not found with id of ${req.params.id}`));
        }

        product = await Product.findByIdAndUpdate(req.params.id, req.body, {
            new: true,
            runValidators: true
        });

        res.status(200).json({ success: true, data: product });
    } catch (error) {
        next(error);
    }
};

// @desc    Delete any product as Admin
// @route   DELETE /api/v1/admin/products/:id
// @access  Private/Admin
const deleteProductAdmin = async (req, res, next) => {
    try {
        const product = await Product.findByIdAndDelete(req.params.id);

        if (!product) {
            return next(new Error(`Product not found with id of ${req.params.id}`));
        }

        res.status(200).json({ success: true, data: {} });
    } catch (error) {
        next(error);
    }
};

// @desc    Get all banners
// @route   GET /api/v1/admin/banners
// @access  Private/Admin
const getBanners = async (req, res, next) => {
    try {
        const banners = await Banner.find().sort('priority');
        res.status(200).json({ success: true, data: banners });
    } catch (error) {
        next(error);
    }
};

// @desc    Create banner
// @route   POST /api/v1/admin/banners
// @access  Private/Admin
const createBanner = async (req, res, next) => {
    try {
        const banner = await Banner.create(req.body);
        res.status(201).json({ success: true, data: banner });
    } catch (error) {
        next(error);
    }
};

// @desc    Update banner
// @route   PUT /api/v1/admin/banners/:id
// @access  Private/Admin
const updateBanner = async (req, res, next) => {
    try {
        const banner = await Banner.findByIdAndUpdate(req.params.id, req.body, { new: true });
        
        // Real-time Sync
        if (global.io) {
            global.io.emit('bannerUpdated', banner);
        }

        res.status(200).json({ success: true, data: banner });
    } catch (error) {
        next(error);
    }
};

// @desc    Delete banner
// @route   DELETE /api/v1/admin/banners/:id
// @access  Private/Admin
const deleteBanner = async (req, res, next) => {
    try {
        await Banner.findByIdAndDelete(req.params.id);
        
        // Real-time Sync
        if (global.io) {
            global.io.emit('bannerDeleted', { id: req.params.id });
        }

        res.status(200).json({ success: true, data: {} });
    } catch (error) {
        next(error);
    }
};

// @desc    Send notification
// @route   POST /api/v1/admin/notifications
// @access  Private/Admin
const sendNotification = async (req, res, next) => {
    try {
        const { title, message, target, specificUserId } = req.body;
        const notification = await Notification.create({ title, message, target, specificUserId });
        
        // Mocking Push Notification Dispatch
        console.log(`Sending Notification [${title}]: ${message} to ${target}`);
        
        // Real-time via Socket.io
        if (global.io) {
            if (target === 'all') {
                global.io.emit('broadcastNotification', { title, message });
            } else if (specificUserId) {
                global.io.to(specificUserId.toString()).emit('personalNotification', { title, message });
            }
        }

        res.status(201).json({ success: true, data: notification });
    } catch (error) {
        next(error);
    }
};

// @desc    Get notification history
// @route   GET /api/v1/admin/notifications
// @access  Private/Admin
const getNotifications = async (req, res, next) => {
    try {
        const notifications = await Notification.find().sort('-sentAt');
        res.status(200).json({ success: true, data: notifications });
    } catch (error) {
        next(error);
    }
};

const getReports = async (req, res, next) => {
    try {
        const reports = await Report.find()
            .populate('reporterId', 'name email')
            .sort('-createdAt');
        res.status(200).json({ success: true, data: reports });
    } catch (error) {
        next(error);
    }
};

const updateReportStatus = async (req, res, next) => {
    try {
        const { status } = req.body;
        const report = await Report.findByIdAndUpdate(req.params.id, { status }, { new: true });
        res.status(200).json({ success: true, data: report });
    } catch (error) {
        next(error);
    }
};

module.exports = {
    getStats,
    getUsers,
    updateUser,
    deleteUser,
    getAds,
    createAd,
    updateAd,
    deleteAd,
    getProductsAdmin,
    createProductAdmin,
    updateProductAdmin,
    deleteProductAdmin,
    updateAdStatus: updateAd, // Keep for backward compat if any, but now points to updateAd
    getBanners,
    createBanner,
    updateBanner,
    deleteBanner,
    sendNotification,
    getNotifications,
    getReports,
    updateReportStatus
};
