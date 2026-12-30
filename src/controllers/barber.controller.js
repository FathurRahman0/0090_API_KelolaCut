const BarberService = require("../services/barber.service");
const { sendError } = require("../utils/appError");

const getAll = async (req, res) => {
    try {
        const data = await BarberService.getAll(req.query);
        return res.status(200).json({ success: true, message: "Daftar karyawan.", data });
    } catch (error) {
        return sendError(res, error);
    }
};

const getById = async (req, res) => {
    try {
        const data = await BarberService.getById(req.params.id);
        return res.status(200).json({ success: true, message: "Detail karyawan.", data });
    } catch (error) {
        return sendError(res, error);
    }
};

const create = async (req, res) => {
    try {
        const data = await BarberService.create(req.user.id_user, req.body);
        return res.status(201).json({ success: true, message: "Karyawan berhasil ditambahkan.", data });
    } catch (error) {
        return sendError(res, error);
    }
};

const update = async (req, res) => {
    try {
        const data = await BarberService.update(req.params.id, req.body);
        return res.status(200).json({ success: true, message: "Data karyawan berhasil diperbarui.", data });
    } catch (error) {
        return sendError(res, error);
    }
};

const updateStatus = async (req, res) => {
    try {
        const data = await BarberService.updateStatus(req.params.id, req.body.status_aktif);
        return res.status(200).json({ success: true, message: "Status karyawan berhasil diperbarui.", data });
    } catch (error) {
        return sendError(res, error);
    }
};

const remove = async (req, res) => {
    try {
        const data = await BarberService.remove(req.params.id);
        const message = data.dinonaktifkan
            ? "Karyawan memiliki riwayat sehingga dinonaktifkan."
            : "Karyawan berhasil dihapus.";
        return res.status(200).json({ success: true, message, data });
    } catch (error) {
        return sendError(res, error);
    }
};

const changeSalary = async (req, res) => {
    try {
        const data = await BarberService.changeSalary(req.params.id, req.body);
        return res.status(201).json({
            success: true,
            message: "Gaji berhasil diubah dan berlaku mulai bulan berikutnya.",
            data
        });
    } catch (error) {
        return sendError(res, error);
    }
};

const getSalaryHistory = async (req, res) => {
    try {
        const data = await BarberService.getSalaryHistory(req.params.id);
        return res.status(200).json({ success: true, message: "Riwayat gaji karyawan.", data });
    } catch (error) {
        return sendError(res, error);
    }
};

module.exports = {
    getAll,
    getById,
    create,
    update,
    updateStatus,
    remove,
    changeSalary,
    getSalaryHistory
};
