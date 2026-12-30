"use strict";

module.exports = {
    async up(queryInterface, Sequelize) {
        await queryInterface.createTable("expenses", {
            id_expense: { type: Sequelize.INTEGER, primaryKey: true, autoIncrement: true, allowNull: false },
            id_user: {
                type: Sequelize.INTEGER,
                allowNull: false,
                references: { model: "users", key: "id_user" },
                onUpdate: "CASCADE",
                onDelete: "RESTRICT"
            },
            nama_pengeluaran: { type: Sequelize.STRING(150), allowNull: false },
            kategori: { type: Sequelize.STRING(50), allowNull: false },
            jumlah: { type: Sequelize.DECIMAL(12, 2), allowNull: false },
            tanggal: { type: Sequelize.DATEONLY, allowNull: false },
            metode_pembayaran: { type: Sequelize.STRING(50) },
            catatan: { type: Sequelize.TEXT }
        });
    },

    async down(queryInterface) {
        await queryInterface.dropTable("expenses");
    }
};