const mongoose = require('mongoose');

const adSchema = new mongoose.Schema({
    title: { type: String, required: true },
    imageUrl: { type: String, required: true },
    linkUrl: { type: String, required: true },
    startDate: { type: Date, required: true },
    endDate: { type: Date, required: true },
    status: { type: String, enum: ['active', 'inactive'], default: 'active' },
    position: { 
        type: String, 
        enum: ['home_banner', 'sidebar', 'listing_page'],
        required: true 
    },
    createdAt: { type: Date, default: Date.now },
});

module.exports = mongoose.model('Ad', adSchema);
