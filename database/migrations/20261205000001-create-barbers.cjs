
"use strict";

module.exports = {
    async up(queryInterface, Sequelize) {
        await queryInterface.createTable("barbers", {
            id_barber: {
                type: Sequelize.INTEGER,
                primaryKey: true,
                autoIncrement: true,
                allowNull: false
            },
            id_user: {
                type: Sequelize.INTEGER,
                allowNull: false,
                references: {
                    model: "users",
                    key: "id_user"
                },
                onUpdate: "CASCADE",
                onDelete: "RESTRICT"
            },
            nama: {
                type: Sequelize.STRING(100),
                allowNull: false
            },
            no_telepon: {
                type: Sequelize.STRING(20),
                allowNull: true
            },
            alamat: {
                type: Sequelize.TEXT,
                allowNull: true
            },
            foto: {
                type: Sequelize.STRING,
                allowNull: true
            },
            tanggal_bergabung: {
                type: Sequelize.DATEONLY,
                allowNull: false
            },
            gaji_sekarang: {
                type: Sequelize.DECIMAL(12, 2),
                allowNull: false,
                defaultValue: 3000000
            },
            status_aktif: {
                type: Sequelize.BOOLEAN,
                allowNull: false,
                defaultValue: true
            }
        });
    },

    async down(queryInterface) {
        await queryInterface.dropTable("barbers");
    }
};
