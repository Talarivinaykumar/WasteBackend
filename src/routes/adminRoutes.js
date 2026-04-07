const express = require('express');
const router = express.Router();
const { 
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
    getBanners,
    createBanner,
    updateBanner,
    deleteBanner,
    sendNotification,
    getNotifications,
    getReports,
    updateReportStatus
} = require('../controllers/adminController');
const { protect, authorize } = require('../middlewares/auth');

router.get('/stats', protect, authorize('admin'), getStats);

// Users Management
router.get('/users', protect, authorize('admin'), getUsers);
router.route('/users/:id')
    .put(protect, authorize('admin'), updateUser)
    .delete(protect, authorize('admin'), deleteUser);

// Campaigns (Ads)
router.route('/ads')
    .get(protect, authorize('admin'), getAds)
    .post(protect, authorize('admin'), createAd);
router.route('/ads/:id')
    .put(protect, authorize('admin'), updateAd)
    .delete(protect, authorize('admin'), deleteAd);

// Products (User Listings) for management
router.route('/products')
    .get(protect, authorize('admin'), getProductsAdmin)
    .post(protect, authorize('admin'), createProductAdmin);

router.route('/products/:id')
    .put(protect, authorize('admin'), updateProductAdmin)
    .delete(protect, authorize('admin'), deleteProductAdmin);

// Banners
router.route('/banners')
    .get(protect, authorize('admin'), getBanners)
    .post(protect, authorize('admin'), createBanner);
router.route('/banners/:id')
    .put(protect, authorize('admin'), updateBanner)
    .delete(protect, authorize('admin'), deleteBanner);

// Notifications
router.route('/notifications')
    .get(protect, authorize('admin'), getNotifications)
    .post(protect, authorize('admin'), sendNotification);

// Reports
router.route('/reports')
    .get(protect, authorize('admin'), getReports);
router.route('/reports/:id')
    .put(protect, authorize('admin'), updateReportStatus);

module.exports = router;
