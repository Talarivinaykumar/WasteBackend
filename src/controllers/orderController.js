const Order = require('../models/Order');
const Product = require('../models/Product');

// @desc    Create new order
// @route   POST /api/v1/orders
// @access  Private/Buyer
const createOrder = async (req, res, next) => {
    const { listingId, amount, productId, price } = req.body;
    const resolvedListingId = listingId || productId;
    const resolvedAmount = amount ?? price;

    try {
        const product = await Product.findById(resolvedListingId);

        if (!product) {
            res.status(404);
            return next(new Error('Product not found'));
        }

        const order = await Order.create({
            listingId: resolvedListingId,
            buyerId: req.user._id,
            sellerId: product.sellerId,
            amount: resolvedAmount,
        });

        // Notify Seller via Socket.io
        if (global.io) {
            global.io.to(product.sellerId.toString()).emit('newOrder', {
                orderId: order._id,
                amount: resolvedAmount,
                title: product.title,
            });
        }

        res.status(201).json(order);
    } catch (error) {
        next(error);
    }
};

// @desc    Get user orders (Buyer/Seller)
// @route   GET /api/v1/orders/myorders
// @access  Private
const getMyOrders = async (req, res, next) => {
    try {
        const orders = await Order.find({
            $or: [{ buyerId: req.user._id }, { sellerId: req.user._id }],
        })
            .populate('listingId', 'title images')
            .populate('buyerId', 'name email')
            .populate('sellerId', 'name email');
        
        res.json(orders);
    } catch (error) {
        next(error);
    }
};

// @desc    Get order by ID
// @route   GET /api/v1/orders/:id
// @access  Private
const getOrderById = async (req, res, next) => {
    try {
        const order = await Order.findById(req.params.id)
            .populate('listingId', 'title images')
            .populate('buyerId', 'name email')
            .populate('sellerId', 'name email');

        if (!order) {
            res.status(404);
            return next(new Error('Order not found'));
        }

        // Check if authorized
        if (
            order.buyerId._id.toString() !== req.user._id.toString() &&
            order.sellerId._id.toString() !== req.user._id.toString() &&
            req.user.role !== 'admin'
        ) {
            res.status(403);
            return next(new Error('Not authorized to view this order'));
        }

        res.json(order);
    } catch (error) {
        next(error);
    }
};

// @desc    Update order status
// @route   PUT /api/v1/orders/:id/status
// @access  Private (Seller/Admin)
const updateOrderStatus = async (req, res, next) => {
    try {
        const order = await Order.findById(req.params.id);

        if (!order) {
            res.status(404);
            return next(new Error('Order not found'));
        }

        order.status = req.body.status || order.status;
        await order.save();

        // Notify Buyer via Socket.io
        if (global.io) {
            global.io.to(order.buyerId.toString()).emit('orderStatus', {
                orderId: order._id,
                status: order.status,
            });
        }

        res.json(order);
    } catch (error) {
        next(error);
    }
};

module.exports = {
    createOrder,
    getMyOrders,
    getOrderById,
    updateOrderStatus,
};
