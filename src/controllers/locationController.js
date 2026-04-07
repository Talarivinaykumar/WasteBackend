const { State, City } = require('../models/Location');

// States
const getStates = async (req, res, next) => {
    try {
        const states = await State.find({});
        res.json(states);
    } catch (error) {
        next(error);
    }
};

const createState = async (req, res, next) => {
    try {
        const state = await State.create(req.body);
        res.status(201).json(state);
    } catch (error) {
        next(error);
    }
};

const deleteState = async (req, res, next) => {
    try {
        await State.findByIdAndDelete(req.params.id);
        res.json({ message: 'State removed' });
    } catch (error) {
        next(error);
    }
};

// Cities
const getCities = async (req, res, next) => {
    try {
        const query = req.query.stateId ? { stateId: req.query.stateId } : {};
        const cities = await City.find(query).populate('stateId', 'name');
        res.json(cities);
    } catch (error) {
        next(error);
    }
};

const createCity = async (req, res, next) => {
    try {
        const city = await City.create(req.body);
        res.status(201).json(city);
    } catch (error) {
        next(error);
    }
};

const deleteCity = async (req, res, next) => {
    try {
        await City.findByIdAndDelete(req.params.id);
        res.json({ message: 'City removed' });
    } catch (error) {
        next(error);
    }
};

module.exports = {
    getStates,
    createState,
    deleteState,
    getCities,
    createCity,
    deleteCity,
};
