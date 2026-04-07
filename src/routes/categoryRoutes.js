const express = require('express');
const router = express.Router();
const {
    getCategories,
    createCategory,
    updateCategory,
    deleteCategory,
    saveSpecTemplate,
    getSpecTemplate,
} = require('../controllers/categoryController');
const { protect, authorize } = require('../middlewares/auth');

router.route('/').get(getCategories).post(protect, authorize('admin'), createCategory);
router
    .route('/:id')
    .put(protect, authorize('admin'), updateCategory)
    .delete(protect, authorize('admin'), deleteCategory);

router.post('/spec-template', protect, authorize('admin'), saveSpecTemplate);
router.get('/:subCategoryId/spec-template', getSpecTemplate);

module.exports = router;
