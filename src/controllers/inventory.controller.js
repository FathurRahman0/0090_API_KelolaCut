const InventoryService = require("../services/inventory.service");
const { sendError } = require("../utils/appError");

const getAll = async (req, res) => {
    try {
        const data = await InventoryService.getAll(req.query);
        return res.status(200).json({ success: true, message: "Daftar barang.", data });
    } catch (error) {
        return sendError(res, error);
    }
};

const getLowStock = async (req, res) => {
    try {
        const data = await InventoryService.getLowStock();
        return res.status(200).json({ success: true, message: "Daftar barang stok rendah.", data });
    } catch (error) {
        return sendError(res, error);
    }
};

const getById = async (req, res) => {
    try {
        const data = await InventoryService.getById(req.params.id);
        return res.status(200).json({ success: true, message: "Detail barang.", data });
    } catch (error) {
        return sendError(res, error);
    }
};

const create = async (req, res) => {
    try {
        const data = await InventoryService.create(req.user.id_user, req.body);
        return res.status(201).json({ success: true, message: "Barang berhasil ditambahkan.", data });
    } catch (error) {
        return sendError(res, error);
    }
};

const update = async (req, res) => {
    try {
        const data = await InventoryService.update(req.params.id, req.body);
        return res.status(200).json({ success: true, message: "Data barang berhasil diperbarui.", data });
    } catch (error) {
        return sendError(res, error);
    }
};

const remove = async (req, res) => {
    try {
        const data = await InventoryService.remove(req.params.id);
        const message = data.dinonaktifkan
            ? "Barang memiliki riwayat stok sehingga dinonaktifkan."
            : "Barang berhasil dihapus.";
        return res.status(200).json({ success: true, message, data });
    } catch (error) {
        return sendError(res, error);
    }
};

const stockIn = async (req, res) => {
    try {
        const data = await InventoryService.stockIn(req.params.id, req.body, req.user.id_user);
        return res.status(201).json({ success: true, message: "Stok masuk berhasil dicatat.", data });
    } catch (error) {
        return sendError(res, error);
    }
};

const stockOut = async (req, res) => {
    try {
        const data = await InventoryService.stockOut(req.params.id, req.body);
        return res.status(201).json({ success: true, message: "Stok keluar berhasil dicatat.", data });
    } catch (error) {
        return sendError(res, error);
    }
};

const getMovements = async (req, res) => {
    try {
        const data = await InventoryService.getMovements(req.params.id);
        return res.status(200).json({ success: true, message: "Riwayat pergerakan stok.", data });
    } catch (error) {
        return sendError(res, error);
    }
};

module.exports = {
    getAll,
    getLowStock,
    getById,
    create,
    update,
    remove,
    stockIn,
    stockOut,
    getMovements
};
