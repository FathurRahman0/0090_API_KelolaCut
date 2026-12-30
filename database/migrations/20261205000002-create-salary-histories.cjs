"use strict";

module.exports = {
    async up(queryInterface, Sequelize) {
        await queryInterface.createTable("salary_histories", {
            id_salary_history: { type: Sequelize.INTEGER, primaryKey: true, autoIncrement: true, allowNull: false },
            id_barber: {
                type: Sequelize.INTEGER,
                allowNull: false,
                references: { model: "barbers", key: "id_barber" },
                onUpdate: "CASCADE",
                onDelete: "RESTRICT"
            },
            gaji_sebelumnya: { type: Sequelize.DECIMAL(12, 2), allowNull: false },
            gaji_baru: { type: Sequelize.DECIMAL(12, 2), allowNull: false },
            tanggal_perubahan: { type: Sequelize.DATEONLY, allowNull: false },
            tanggal_berlaku: { type: Sequelize.DATEONLY, allowNull: false }
        });
    },

    async down(queryInterface) {
        await queryInterface.dropTable("salary_histories");
    }
};