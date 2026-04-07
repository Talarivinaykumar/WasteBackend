const Category = require('../models/Category');
const SpecTemplate = require('../models/SpecTemplate');

// @desc    Get all categories
// @route   GET /api/v1/categories
// @access  Public
const getCategories = async (req, res, next) => {
    try {
        const categories = await Category.find({ status: 'active' });
        res.json({ success: true, data: categories });
    } catch (error) {
        next(error);
    }
};

// @desc    Create category (Admin)
// @route   POST /api/v1/categories
// @access  Private/Admin
const createCategory = async (req, res, next) => {
    try {
        // Sanitize parentId to avoid Mongoose casting errors with empty strings
        if (req.body.parentId === '' || req.body.parentId === 'null') {
            req.body.parentId = null;
        }

        const category = await Category.create(req.body);
        
        if (global.io) {
            global.io.emit('categoryCreated', category);
        }

        res.status(201).json({ success: true, data: category });
    } catch (error) {
        next(error);
    }
};

// @desc    Update category (Admin)
// @route   PUT /api/v1/categories/:id
// @access  Private/Admin
const updateCategory = async (req, res, next) => {
    try {
        const category = await Category.findByIdAndUpdate(req.params.id, req.body, {
            new: true,
            runValidators: true,
        });

        if (global.io) {
            global.io.emit('categoryUpdated', category);
        }

        res.json({ success: true, data: category });
    } catch (error) {
        next(error);
    }
};

// @desc    Delete category (Admin)
// @route   DELETE /api/v1/categories/:id
// @access  Private/Admin
const deleteCategory = async (req, res, next) => {
    try {
        const category = await Category.findById(req.params.id);

        if (!category) {
            res.status(404);
            return next(new Error('Category not found'));
        }

        await category.deleteOne();

        if (global.io) {
            global.io.emit('categoryDeleted', { id: req.params.id });
        }

        res.json({ success: true, data: {} });
    } catch (error) {
        next(error);
    }
};

// @desc    Save spec template (Admin)
// @route   POST /api/v1/categories/spec-template
// @access  Private/Admin
const saveSpecTemplate = async (req, res, next) => {
    const { subCategoryId, fields } = req.body;

    try {
        let template = await SpecTemplate.findOne({ subCategoryId });

        if (template) {
            template.fields = fields;
            await template.save();
        } else {
            template = await SpecTemplate.create({ subCategoryId, fields });
        }

        res.status(201).json({ success: true, data: template });
    } catch (error) {
        next(error);
    }
};

// @desc    Get spec template by sub-category
// @route   GET /api/v1/categories/:subCategoryId/spec-template
// @access  Public
const getSpecTemplate = async (req, res, next) => {
    try {
        const template = await SpecTemplate.findOne({
            subCategoryId: req.params.subCategoryId,
        });

        res.json({ success: true, data: template || { fields: [] } });
    } catch (error) {
        next(error);
    }
};

module.exports = {
    getCategories,
    createCategory,
    updateCategory,
    deleteCategory,
    saveSpecTemplate,
    getSpecTemplate,
};
