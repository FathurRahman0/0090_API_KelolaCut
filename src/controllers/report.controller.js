const ReportService = require("../services/report.service");
const { sendError } = require("../utils/appError");

const getReport = async (req, res) => {
    try {
        const data = await ReportService.getReport(req.query);
        return res.status(200).json({ success: true, message: "Laporan berdasarkan periode.", data });
    } catch (error) {
        return sendError(res, error);
    }
};

module.exports = { getReport };
