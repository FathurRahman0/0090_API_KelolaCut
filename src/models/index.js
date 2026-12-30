
const sequelize = require("../config/database");

const User = require("./User.model");
const Barber = require("./Barber");
const SalaryHistory = require("./SalaryHistory");
const SalaryPayment = require("./SalaryPayment");
const Income = require("./Income");
const Expense = require("./Expense");
const Inventory = require("./Inventory");
const StockMovement = require("./StockMovement");

// Users
User.hasMany(Barber, { foreignKey: "id_user" });
User.hasMany(Inventory, { foreignKey: "id_user" });
User.hasMany(Income, { foreignKey: "id_user" });
User.hasMany(Expense, { foreignKey: "id_user" });
Barber.belongsTo(User, { foreignKey: "id_user" });
Inventory.belongsTo(User, { foreignKey: "id_user" });
Income.belongsTo(User, { foreignKey: "id_user" });
Expense.belongsTo(User, { foreignKey: "id_user" });

// Barbers
Barber.hasMany(SalaryHistory, { foreignKey: "id_barber" });
Barber.hasMany(SalaryPayment, { foreignKey: "id_barber" });
SalaryHistory.belongsTo(Barber, { foreignKey: "id_barber" });
SalaryPayment.belongsTo(Barber, { foreignKey: "id_barber" });

// Expenses
Expense.hasOne(SalaryPayment, { foreignKey: "id_expense" });
Expense.hasMany(StockMovement, { foreignKey: "id_expense" });
SalaryPayment.belongsTo(Expense, { foreignKey: "id_expense" });
StockMovement.belongsTo(Expense, { foreignKey: "id_expense" });

// Inventory
Inventory.hasMany(StockMovement, { foreignKey: "id_item" });
StockMovement.belongsTo(Inventory, { foreignKey: "id_item" });

const db = {
    sequelize,
    User,
    Barber,
    SalaryHistory,
    SalaryPayment,
    Income,
    Expense,
    Inventory,
    StockMovement
};

const connectDB = async () => {
    try {
        await sequelize.authenticate();
        console.log("Database connected successfully!");
    } catch (error) {
        console.error("Unable to connect to database:", error.message);
    }
};

module.exports = { db, connectDB };
