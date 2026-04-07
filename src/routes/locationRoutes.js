const express = require('express');
const router = express.Router();
const {
    getStates,
    createState,
    deleteState,
    getCities,
    createCity,
    deleteCity,
} = require('../controllers/locationController');
const { protect, authorize } = require('../middlewares/auth');

router.get('/states', getStates);
router.post('/states', protect, authorize('admin'), createState);
router.delete('/states/:id', protect, authorize('admin'), deleteState);

router.get('/cities', getCities);
router.post('/cities', protect, authorize('admin'), createCity);
router.delete('/cities/:id', protect, authorize('admin'), deleteCity);

module.exports = router;
