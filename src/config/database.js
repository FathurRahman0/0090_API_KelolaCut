const { Sequelize } = require("sequelize");
const pg = require("pg");
require("dotenv").config();

const sequelize = new Sequelize(
    process.env.DB_NAME,
    process.env.DB_USER,
    process.env.DB_PASSWORD,
    {
        host: process.env.DB_HOST,
        port: process.env.DB_PORT,
        dialect: "postgres",
        dialectModule: pg,
        logging: false,
        dialectOptions:
            process.env.DB_SSL === "true"
                ? { ssl: { require: true, rejectUnauthorized: false } }
                : {}
    }
);

// Kolom DECIMAL dikembalikan sebagai angka (bukan teks)
pg.types.setTypeParser(1700, (value) => parseFloat(value));

module.exports = sequelize;
