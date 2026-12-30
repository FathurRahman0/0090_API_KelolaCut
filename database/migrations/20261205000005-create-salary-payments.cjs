"use strict";

module.exports = {
    async up(queryInterface, Sequelize) {
        await queryInterface.createTable("salary_payments", {
            id_salary_payment: { type: Sequelize.INTEGER, primaryKey: true, autoIncrement: true, allowNull: false },
            id_barber: {
                type: Sequelize.INTEGER,
                allowNull: false,
                references: { model: "barbers", key: "id_barber" },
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
            periode_gaji: { type: Sequelize.DATEONLY, allowNull: false },
            jumlah_gaji: { type: Sequelize.DECIMAL(12, 2), allowNull: false },
            status: { type: Sequelize.STRING(20), allowNull: false, defaultValue: "Sudah Dibayar" },
            tanggal_pembayaran: { type: Sequelize.DATEONLY }
        });

        // Satu barber hanya boleh punya satu pembayaran untuk satu periode
        await queryInterface.addIndex("salary_payments", ["id_barber", "periode_gaji"], {
            unique: true,
            name: "uq_salary_barber_periode"
        });
    },

    async down(queryInterface) {
        await queryInterface.dropTable("salary_payments");
    }
};