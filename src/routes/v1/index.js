const express = require("express");

const router = express.Router();

router.use("/auth", require("./auth.routes"));
router.use("/barbers", require("./barber.routes"));
router.use("/inventory", require("./inventory.routes"));
router.use("/incomes", require("./income.routes"));
router.use("/expenses", require("./expense.routes"));
router.use("/salary-payments", require("./salaryPayment.routes"));
router.use("/dashboard", require("./dashboard.routes"));
router.use("/reports", require("./report.routes"));

module.exports = router;
