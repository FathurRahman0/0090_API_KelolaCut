const express = require("express");
const controller = require("../../controllers/salaryPayment.controller");
const authMiddleware = require("../../middlewares/auth.middleware");
const validate = require("../../middlewares/validate.middleware");
const {
    createPaymentValidation,
    overviewValidation,
    listPaymentValidation
} = require("../../validations/salaryPayment.validation");

const router = express.Router();

router.use(authMiddleware);

router.get("/overview", overviewValidation, validate, controller.overview);
router.post("/", createPaymentValidation, validate, controller.create);
router.get("/", listPaymentValidation, validate, controller.getAll);

module.exports = router;
