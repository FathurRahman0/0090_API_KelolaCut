"use strict";

module.exports = {
    async up(queryInterface, Sequelize) {
        await queryInterface.createTable("stock_movements", {
            id_movement: { type: Sequelize.INTEGER, primaryKey: true, autoIncrement: true, allowNull: false },
            id_item: {
                type: Sequelize.INTEGER,
                allowNull: false,
                references: { model: "inventory", key: "id_item" },
                onUpdate: "CASCADE",
                onDelete: "RESTRICT"
            },
            id_expense: {
                type: Sequelize.INTEGER,
                allowNull: true,
                references: { model: "expenses", key: "id_expense" },
                onUpdate: "CASCADE",
                onDelete: "RESTRICT"
            },
            jenis_pergerakan: { type: Sequelize.STRING(20), allowNull: false },
            jumlah: { type: Sequelize.INTEGER, allowNull: false },
            tanggal: { type: Sequelize.DATEONLY, allowNull: false },
            catatan: { type: Sequelize.TEXT }
        });
    },

    async down(queryInterface) {
        await queryInterface.dropTable("stock_movements");
    }
};