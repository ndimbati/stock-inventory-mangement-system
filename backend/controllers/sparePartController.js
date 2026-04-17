const sparePartService = require('../services/sparePartService');

const getAll = async (req, res, next) => {
    try {
        const parts = await sparePartService.getAllSpareParts(req.query.name);
        res.json({ message: 'Spare parts fetched successfully', count: parts.length, data: parts });
    } catch (err) { next(err); }
};

const getOne = async (req, res, next) => {
    try {
        const part = await sparePartService.getSparePartById(req.params.id);
        if (!part) return res.status(404).json({ message: 'Spare part not found' });
        res.json({ message: 'Spare part fetched successfully', data: part });
    } catch (err) { next(err); }
};

const create = async (req, res, next) => {
    try {
        await sparePartService.createSparePart(req.body);
        res.status(201).json({ message: 'Spare part created successfully' });
    } catch (err) { next(err); }
};

const update = async (req, res, next) => {
    try {
        const part = await sparePartService.updateSparePart(req.params.id, req.body);
        res.json({ message: 'Spare part updated successfully', data: part });
    } catch (err) { next(err); }
};

const remove = async (req, res, next) => {
    try {
        await sparePartService.deleteSparePart(req.params.id);
        res.json({ message: 'Spare part deleted successfully' });
    } catch (err) { next(err); }
};

module.exports = { getAll, getOne, create, update, remove };
