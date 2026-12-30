const express = require("express");
const controller = require("../../controllers/auth.controller");
const authMiddleware = require("../../middlewares/auth.middleware");
const validate = require("../../middlewares/validate.middleware");
const {
    registerValidation,
    loginValidation,
    refreshValidation
} = require("../../validations/auth.validation");

const router = express.Router();

router.post("/register", registerValidation, validate, controller.register);
router.post("/login", loginValidation, validate, controller.login);
router.post("/refresh", refreshValidation, validate, controller.refresh);
router.post("/logout", authMiddleware, controller.logout);
router.get("/me", authMiddleware, controller.me);

module.exports = router;
