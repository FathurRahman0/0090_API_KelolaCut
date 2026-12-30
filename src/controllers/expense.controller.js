const ExpenseService = require("../services/expense.service");
const { sendError } = require("../utils/appError");

const getCategories = async (req, res) => {
    return res.status(200).json({
        success: true,
        message: "Daftar kategori pengeluaran.",
        data: ExpenseService.getCategories()
    });
};

const getAll = async (req, res) => {
    try {
        const data = await ExpenseService.getAll(req.query);
        return res.status(200).json({ success: true, message: "Daftar pengeluaran.", data });
    } catch (error) {
        return sendError(res, error);
    }
};

const getById = async (req, res) => {
    try {
        const data = await ExpenseService.getById(req.params.id);
        return res.status(200).json({ success: true, message: "Detail pengeluaran.", data });
    } catch (error) {
        return sendError(res, error);
    }
};

const create = async (req, res) => {
    try {
        const data = await ExpenseService.create(req.user.id_user, req.body);
        return res.status(201).json({ success: true, message: "Pengeluaran berhasil ditambahkan.", data });
    } catch (error) {
        return sendError(res, error);
    }
};

const update = async (req, res) => {
    try {
        const data = await ExpenseService.update(req.params.id, req.body);
        return res.status(200).json({ success: true, message: "Pengeluaran berhasil diperbarui.", data });
    } catch (error) {
        return sendError(res, error);
    }
};

const remove = async (req, res) => {
    try {
        const data = await ExpenseService.remove(req.params.id);
        return res.status(200).json({ success: true, message: "Pengeluaran berhasil dihapus.", data });
    } catch (error) {
        return sendError(res, error);
    }
};

module.exports = { getCategories, getAll, getById, create, update, remove };
