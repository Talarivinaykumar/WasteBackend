const mongoose = require('mongoose');

const specTemplateSchema = new mongoose.Schema({
    subCategoryId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Category',
        required: true,
        unique: true,
    },
    fields: [
        {
            name: { type: String, required: true },
            type: {
                type: String,
                enum: ['text', 'number', 'select', 'date'],
                default: 'text',
            },
            options: [String], // for select type
            required: { type: Boolean, default: false },
        },
    ],
    createdAt: {
        type: Date,
        default: Date.now,
    },
});

module.exports = mongoose.model('SpecTemplate', specTemplateSchema);
