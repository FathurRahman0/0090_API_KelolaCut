const { DataTypes } = require("sequelize");
const sequelize = require("../config/database");

const Expense = sequelize.define(
    "Expense",
    {
        id_expense: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true, allowNull: false },
        id_user: { type: DataTypes.INTEGER, allowNull: false },
        nama_pengeluaran: { type: DataTypes.STRING(150), allowNull: false },
        kategori: { type: DataTypes.STRING(50), allowNull: false },
        jumlah: { type: DataTypes.DECIMAL(12, 2), allowNull: false, get() { const v = this.getDataValue("jumlah"); return v === null || v === undefined ? v : Number(v); } },
        tanggal: { type: DataTypes.DATEONLY, allowNull: false },
        metode_pembayaran: { type: DataTypes.STRING(50) },
        catatan: { type: DataTypes.TEXT }
    },
    { tableName: "expenses", timestamps: false }
);

// Kategori yang boleh dipilih Owner. Kategori "Gaji" hanya dibuat oleh sistem.
Expense.KATEGORI_OPERASIONAL = [
    "Sewa",
    "Listrik dan Air",
    "Peralatan",
    "Perlengkapan",
    "Pembelian Barang",
    "Lainnya"
];
Expense.KATEGORI_GAJI = "Gaji";
Expense.KATEGORI_PEMBELIAN = "Pembelian Barang";

module.exports = Expense;
