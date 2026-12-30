const express = require("express");
const controller = require("../../controllers/expense.controller");
const authMiddleware = require("../../middlewares/auth.middleware");
const validate = require("../../middlewares/validate.middleware");
const {
    expenseValidation,
    updateExpenseValidation
} = require("../../validations/expense.validation");

const router = express.Router();

router.use(authMiddleware);

router.get("/categories", controller.getCategories);
router.get("/", controller.getAll);
router.post("/", expenseValidation, validate, controller.create);
router.get("/:id", controller.getById);
router.put("/:id", updateExpenseValidation, validate, controller.update);
router.delete("/:id", controller.remove);

module.exports = router;
