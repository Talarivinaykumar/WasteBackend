const mongoose = require('mongoose');

const stateSchema = new mongoose.Schema({
    name: { type: String, required: true, unique: true },
    status: { type: String, enum: ['active', 'inactive'], default: 'active' },
});

const citySchema = new mongoose.Schema({
    name: { type: String, required: true },
    stateId: { type: mongoose.Schema.Types.ObjectId, ref: 'State', required: true },
    status: { type: String, enum: ['active', 'inactive'], default: 'active' },
});

const State = mongoose.model('State', stateSchema);
const City = mongoose.model('City', citySchema);

module.exports = { State, City };
