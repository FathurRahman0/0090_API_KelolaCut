const { query } = require("express-validator");
const { isValidDateStr } = require("../utils/dateHelper");

const DATE = { format: "YYYY-MM-DD", strictMode: true };

const periodValidation = [
    query("start")
        .optional({ values: "falsy" })
        .isDate(DATE).withMessage("Tanggal awal harus berformat YYYY-MM-DD").bail()
        .custom((value, { req }) => Boolean(req.query.end))
        .withMessage("Tanggal awal dan tanggal akhir harus diisi bersamaan"),
    query("end")
        .optional({ values: "falsy" })
        .isDate(DATE).withMessage("Tanggal akhir harus berformat YYYY-MM-DD").bail()
        .custom((value, { req }) => Boolean(req.query.start))
        .withMessage("Tanggal awal dan tanggal akhir harus diisi bersamaan").bail()
        .custom((value, { req }) => !isValidDateStr(req.query.start) || req.query.start <= value)
        .withMessage("Tanggal awal tidak boleh setelah tanggal akhir"),
    query("preset")
        .optional({ values: "falsy" })
        .isIn(["bulan_ini", "tahun_ini"])
        .withMessage("Preset periode harus bulan_ini atau tahun_ini")
];

module.exports = { periodValidation };
