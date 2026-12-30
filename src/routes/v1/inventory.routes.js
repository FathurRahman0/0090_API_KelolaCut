const express = require("express");
const controller = require("../../controllers/inventory.controller");
const authMiddleware = require("../../middlewares/auth.middleware");
const validate = require("../../middlewares/validate.middleware");
const {
    createItemValidation,
    updateItemValidation,
    stockInValidation,
    stockOutValidation
} = require("../../validations/inventory.validation");

const router = express.Router();

router.use(authMiddleware);

router.get("/", controller.getAll);
router.post("/", createItemValidation, validate, controller.create);
router.get("/low-stock", controller.getLowStock);
router.get("/:id", controller.getById);
router.put("/:id", updateItemValidation, validate, controller.update);
router.delete("/:id", controller.remove);
router.post("/:id/stock-in", stockInValidation, validate, controller.stockIn);
router.post("/:id/stock-out", stockOutValidation, validate, controller.stockOut);
router.get("/:id/movements", controller.getMovements);

module.exports = router;
