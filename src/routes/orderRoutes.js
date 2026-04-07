const express = require('express');
const router = express.Router();
const {
    createOrder,
    getMyOrders,
    getOrderById,
    updateOrderStatus,
} = require('../controllers/orderController');
const { protect, authorize } = require('../middlewares/auth');

router.route('/').post(protect, authorize('buyer', 'both'), createOrder).get(protect, authorize('admin'), getMyOrders); // Added GET for admin
router.get('/myorders', protect, getMyOrders);
router
    .route('/:id')
    .get(protect, getOrderById)
    .put(protect, authorize('admin', 'seller'), updateOrderStatus);

module.exports = router;
