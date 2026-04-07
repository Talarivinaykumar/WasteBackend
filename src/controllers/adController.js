const Ad = require('../models/Ad');

const getAds = async (req, res, next) => {
    try {
        const ads = await Ad.find({ status: 'active' });
        res.json(ads);
    } catch (error) {
        next(error);
    }
};

const createAd = async (req, res, next) => {
    try {
        const ad = await Ad.create(req.body);
        res.status(201).json(ad);
    } catch (error) {
        next(error);
    }
};

const updateAd = async (req, res, next) => {
    try {
        const ad = await Ad.findByIdAndUpdate(req.params.id, req.body, { new: true });
        res.json(ad);
    } catch (error) {
        next(error);
    }
};

const deleteAd = async (req, res, next) => {
    try {
        await Ad.findByIdAndDelete(req.params.id);
        res.json({ message: 'Ad removed' });
    } catch (error) {
        next(error);
    }
};

module.exports = { getAds, createAd, updateAd, deleteAd };
