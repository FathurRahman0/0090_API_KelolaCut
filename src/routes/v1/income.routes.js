const express = require("express");
const controller = require("../../controllers/income.controller");
const authMiddleware = require("../../middlewares/auth.middleware");
const validate = require("../../middlewares/validate.middleware");
const { incomeValidation } = require("../../validations/income.validation");

const router = express.Router();

router.use(authMiddleware);

router.get("/", controller.getAll);
router.post("/", incomeValidation, validate, controller.create);
router.get("/:id", controller.getById);
router.put("/:id", incomeValidation, validate, controller.update);
router.delete("/:id", controller.remove);

module.exports = router;
