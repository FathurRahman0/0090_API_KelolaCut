const express = require("express");
const controller = require("../../controllers/report.controller");
const authMiddleware = require("../../middlewares/auth.middleware");
const validate = require("../../middlewares/validate.middleware");
const { periodValidation } = require("../../validations/period.validation");

const router = express.Router();

router.get("/", authMiddleware, periodValidation, validate, controller.getReport);

module.exports = router;
