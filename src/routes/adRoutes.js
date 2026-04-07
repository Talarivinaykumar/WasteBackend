const express = require('express');
const router = express.Router();
const {
    getAds,
    createAd,
    updateAd,
    deleteAd,
} = require('../controllers/adController');
const { protect, authorize } = require('../middlewares/auth');

router.get('/', getAds);
router.post('/', protect, authorize('admin'), createAd);
router.put('/:id', protect, authorize('admin'), updateAd);
router.delete('/:id', protect, authorize('admin'), deleteAd);

module.exports = router;
