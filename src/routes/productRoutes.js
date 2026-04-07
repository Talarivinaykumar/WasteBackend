const express = require('express');
const router = express.Router();
const {
    getProducts,
    getProductById,
    createProduct,
    updateProduct,
    reviewProduct,
    deleteProduct,
    bulkApproveProducts,
    getMyProducts,
    reportProduct
} = require('../controllers/productController');
const { getBanners } = require('../controllers/adminController');
const { protect, authorize } = require('../middlewares/auth');
const upload = require('../middlewares/upload');

router.route('/').get(getProducts).post(protect, authorize('seller', 'both'), createProduct);
router.post('/upload-images', protect, authorize('seller', 'both'), upload.array('images', 5), (req, res) => {
    const urls = req.files.map(file => `/uploads/${file.filename}`);
    res.status(200).json({ 
        success: true, 
        data: urls,
        urls: urls // Keep for backward compatibility
    });
});

router.post('/bulk-approve', protect, authorize('admin'), bulkApproveProducts);
router.get('/myproducts', protect, getMyProducts);
router.get('/banners', getBanners); // Public banners

router
    .route('/:id')
    .get(getProductById)
    .put(protect, updateProduct)
    .delete(protect, deleteProduct);

router.put('/:id/review', protect, authorize('admin'), reviewProduct);
router.post('/:id/report', protect, reportProduct);

module.exports = router;
