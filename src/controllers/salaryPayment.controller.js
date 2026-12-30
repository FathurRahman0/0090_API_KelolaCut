const SalaryPaymentService = require("../services/salaryPayment.service");
const { sendError } = require("../utils/appError");

const overview = async (req, res) => {
    try {
        const data = await SalaryPaymentService.overview(req.query.periode);
        return res.status(200).json({ success: true, message: "Status pembayaran gaji per periode.", data });
    } catch (error) {
        return sendError(res, error);
    }
};

const create = async (req, res) => {
    try {
        const data = await SalaryPaymentService.create(req.user.id_user, req.body);
        return res.status(201).json({ success: true, message: "Pembayaran gaji berhasil dicatat.", data });
    } catch (error) {
        return sendError(res, error);
    }
};

const getAll = async (req, res) => {
    try {
        const data = await SalaryPaymentService.getAll(req.query);
        return res.status(200).json({ success: true, message: "Riwayat pembayaran gaji.", data });
    } catch (error) {
        return sendError(res, error);
    }
};

module.exports = { overview, create, getAll };
