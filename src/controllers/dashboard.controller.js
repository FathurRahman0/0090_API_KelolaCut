const DashboardService = require("../services/dashboard.service");
const { sendError } = require("../utils/appError");

const getSummary = async (req, res) => {
    try {
        const data = await DashboardService.getSummary(req.query);
        return res.status(200).json({ success: true, message: "Ringkasan Dashboard.", data });
    } catch (error) {
        return sendError(res, error);
    }
};

module.exports = { getSummary };
