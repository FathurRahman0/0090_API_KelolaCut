const express = require("express");
const controller = require("../../controllers/barber.controller");
const authMiddleware = require("../../middlewares/auth.middleware");
const validate = require("../../middlewares/validate.middleware");
const {
    createBarberValidation,
    updateBarberValidation,
    updateStatusValidation,
    changeSalaryValidation
} = require("../../validations/barber.validation");

const router = express.Router();

router.use(authMiddleware);

router.get("/", controller.getAll);
router.post("/", createBarberValidation, validate, controller.create);
router.get("/:id", controller.getById);
router.put("/:id", updateBarberValidation, validate, controller.update);
router.patch("/:id/status", updateStatusValidation, validate, controller.updateStatus);
router.delete("/:id", controller.remove);
router.put("/:id/salary", changeSalaryValidation, validate, controller.changeSalary);
router.get("/:id/salary-history", controller.getSalaryHistory);

module.exports = router;
