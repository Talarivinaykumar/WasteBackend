const Product = require('../models/Product');
const Report = require('../models/Report');

// @desc    Get all products
// @route   GET /api/v1/products
// @access  Public
const getProducts = async (req, res, next) => {
    try {
        const { category, subCategory, search, featured, sellerId } = req.query;
        let query = { status: 'approved' }; // default to approved only for public

        if (category) query.category = category;
        if (subCategory) query.subCategory = subCategory;
        if (sellerId) query.sellerId = sellerId;
        if (featured) query.featured = featured === 'true';
        if (search) {
            query.title = { $regex: search, $options: 'i' };
        }

        let queryBuilder = Product.find(query)
            .populate('category', 'name')
            .populate('subCategory', 'name')
            .populate('sellerId', 'name email verified');

        // Apply Sort
        const { sort } = req.query;
        if (sort === 'price_asc') queryBuilder.sort({ price: 1 });
        else if (sort === 'price_desc') queryBuilder.sort({ price: -1 });
        else if (sort === 'newest') queryBuilder.sort({ createdAt: -1 });
        else queryBuilder.sort({ createdAt: -1 }); // default newest

        const products = await queryBuilder;
        
        res.json({ success: true, data: products });
    } catch (error) {
        next(error);
    }
};

// @desc    Get product by ID
// @route   GET /api/v1/products/:id
// @access  Public
const getProductById = async (req, res, next) => {
    try {
        const product = await Product.findById(req.params.id)
            .populate('category', 'name')
            .populate('subCategory', 'name')
            .populate('sellerId', 'name email verified phone');

        if (!product) {
            res.status(404);
            return next(new Error('Product not found'));
        }

        product.viewCount += 1;
        await product.save();

        res.json({ success: true, data: product });
    } catch (error) {
        next(error);
    }
};

// @desc    Create product (Seller)
// @route   POST /api/v1/products
// @access  Private
const createProduct = async (req, res, next) => {
    try {
        // Add seller ID
        req.body.sellerId = req.user._id;

        const product = await Product.create(req.body);

        // Notify Admin via Socket.io
        if (global.io) {
            global.io.emit('newProduct', {
                productId: product._id,
                title: product.title,
            });
        }

        res.status(201).json({ success: true, data: product });
    } catch (error) {
        next(error);
    }
};

// @desc    Update product (Owner/Admin)
// @route   PUT /api/v1/products/:id
// @access  Private
const updateProduct = async (req, res, next) => {
    try {
        let product = await Product.findById(req.params.id);

        if (!product) {
            res.status(404);
            return next(new Error('Product not found'));
        }

        // Check ownership or admin
        if (
            product.sellerId.toString() !== req.user._id.toString() &&
            req.user.role !== 'admin'
        ) {
            res.status(403);
            return next(new Error('Not authorized to update this product'));
        }

        product = await Product.findByIdAndUpdate(req.params.id, req.body, {
            new: true,
            runValidators: true,
        });

        if (global.io) {
            global.io.emit('productUpdated', product);
        }

        res.json({ success: true, data: product });
    } catch (error) {
        next(error);
    }
};

// @desc    Review product (Admin)
// @route   PUT /api/v1/products/:id/review
// @access  Private/Admin
const reviewProduct = async (req, res, next) => {
    const { status } = req.body; // approved | rejected | blocked

    try {
        const product = await Product.findById(req.params.id);

        if (!product) {
            res.status(404);
            return next(new Error('Product not found'));
        }

        product.status = status;
        await product.save();

        // Notify Seller via Socket.io
        if (global.io) {
            global.io.to(product.sellerId.toString()).emit('productStatus', {
                productId: product._id,
                status,
            });
        }

        res.json({ success: true, data: product });
    } catch (error) {
        next(error);
    }
};

// @desc    Delete product (Owner/Admin)
// @route   DELETE /api/v1/products/:id
// @access  Private
const deleteProduct = async (req, res, next) => {
    try {
        const product = await Product.findById(req.params.id);

        if (!product) {
            res.status(404);
            return next(new Error('Product not found'));
        }

        if (
            product.sellerId.toString() !== req.user._id.toString() &&
            req.user.role !== 'admin'
        ) {
            res.status(403);
            return next(new Error('Not authorized to delete this product'));
        }

        await product.deleteOne();

        if (global.io) {
            global.io.emit('productDeleted', { id: req.params.id });
        }

        res.json({ success: true, data: {} });
    } catch (error) {
        next(error);
    }
};

const bulkApproveProducts = async (req, res, next) => {
    try {
        const { productIds, status } = req.body;
        await Product.updateMany(
            { _id: { $in: productIds } },
            { $set: { status: status || 'active' } }
        );

        if (global.io) {
            global.io.emit('bulkProductStatus', { productIds, status });
        }

        res.status(200).json({ success: true, data: {} });
    } catch (error) {
        next(error);
    }
};

const getMyProducts = async (req, res, next) => {
    try {
        const products = await Product.find({ sellerId: req.user._id })
            .populate('category', 'name')
            .populate('subCategory', 'name');
        res.json({ success: true, data: products });
    } catch (error) {
        next(error);
    }
};

const reportProduct = async (req, res, next) => {
    try {
        const { reason, description } = req.body;
        const report = await Report.create({
            reporterId: req.user._id,
            targetType: 'product',
            targetId: req.params.id,
            reason,
            description
        });

        // Notify Admin via Socket.io
        if (global.io) {
            global.io.emit('newReport', {
                reportId: report._id,
                targetId: req.params.id,
                reason
            });
        }

        res.status(201).json({ success: true, data: report });
    } catch (error) {
        next(error);
    }
};

module.exports = {
    getProducts,
    getProductById,
    createProduct,
    updateProduct,
    reviewProduct,
    deleteProduct,
    bulkApproveProducts,
    getMyProducts,
    reportProduct
};
