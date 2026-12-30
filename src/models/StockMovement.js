const { DataTypes } = require("sequelize");
const sequelize = require("../config/database");

const StockMovement = sequelize.define(
    "StockMovement",
    {
        id_movement: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true, allowNull: false },
        id_item: { type: DataTypes.INTEGER, allowNull: false },
        id_expense: { type: DataTypes.INTEGER, allowNull: true },
        jenis_pergerakan: { type: DataTypes.STRING(20), allowNull: false },
        jumlah: { type: DataTypes.INTEGER, allowNull: false },
        tanggal: { type: DataTypes.DATEONLY, allowNull: false },
        catatan: { type: DataTypes.TEXT }
    },
    { tableName: "stock_movements", timestamps: false }
);

module.exports = StockMovement;
