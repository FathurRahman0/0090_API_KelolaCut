"use strict";

module.exports = {
    async up(queryInterface, Sequelize) {
        await queryInterface.createTable("inventory", {
            id_item: { type: Sequelize.INTEGER, primaryKey: true, autoIncrement: true, allowNull: false },
            id_user: {
                type: Sequelize.INTEGER,
                allowNull: false,
                references: { model: "users", key: "id_user" },
                onUpdate: "CASCADE",
                onDelete: "RESTRICT"
            },
            nama_barang: { type: Sequelize.STRING(150), allowNull: false },
            kategori: { type: Sequelize.STRING(50) },
            jumlah_stok: { type: Sequelize.INTEGER, allowNull: false, defaultValue: 0 },
            satuan: { type: Sequelize.STRING(30) },
            harga_beli: { type: Sequelize.DECIMAL(12, 2), defaultValue: 0 },
            stok_minimum: { type: Sequelize.INTEGER, allowNull: false, defaultValue: 0 },
            status_aktif: { type: Sequelize.BOOLEAN, allowNull: false, defaultValue: true }
        });
    },

    async down(queryInterface) {
        await queryInterface.dropTable("inventory");
    }
};