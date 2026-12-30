const IncomeService = require("../services/income.service");
const { sendError } = require("../utils/appError");

const getAll = async (req, res) => {
    try {
        const data = await IncomeService.getAll(req.query);
        return res.status(200).json({ success: true, message: "Daftar pemasukan.", data });
    } catch (error) {
        return sendError(res, error);
    }
};

const getById = async (req, res) => {
    try {
        const data = await IncomeService.getById(req.params.id);
        return res.status(200).json({ success: true, message: "Detail pemasukan.", data });
    } catch (error) {
        return sendError(res, error);
    }
};

const create = async (req, res) => {
    try {
        const data = await IncomeService.create(req.user.id_user, req.body);
        return res.status(201).json({ success: true, message: "Pemasukan berhasil ditambahkan.", data });
    } catch (error) {
        return sendError(res, error);
    }
};

const update = async (req, res) => {
    try {
        const data = await IncomeService.update(req.params.id, req.body);
        return res.status(200).json({ success: true, message: "Pemasukan berhasil diperbarui.", data });
    } catch (error) {
        return sendError(res, error);
    }
};

const remove = async (req, res) => {
    try {
        const data = await IncomeService.remove(req.params.id);
        return res.status(200).json({ success: true, message: "Pemasukan berhasil dihapus.", data });
    } catch (error) {
        return sendError(res, error);
    }
};

module.exports = { getAll, getById, create, update, remove };
