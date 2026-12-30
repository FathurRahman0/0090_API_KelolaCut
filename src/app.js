
const express = require("express");
const cors = require("cors");
const { db } = require("./models");
const routes = require("./routes/v1");

const app = express();

app.use(cors());
app.use(express.json());

// Cek server dan koneksi database
app.get("/health", async (req, res) => {
    try {
        await db.sequelize.authenticate();

        return res.status(200).json({
            success: true,
            message: "KelolaCut API berjalan",
            database: "connected",
            waktu: new Date().toISOString()
        });
    } catch (error) {
        return res.status(503).json({
            success: false,
            message: "Database tidak dapat dihubungi",
            database: "disconnected"
        });
    }
});

// Routes API versi 1
app.use("/api/v1", routes);

// Endpoint tidak ditemukan
app.use((req, res) => {
    res.status(404).json({
        success: false,
        message: "Endpoint tidak ditemukan"
    });
});

// Penanganan error umum
app.use((err, req, res, next) => {
    if (err.type === "entity.parse.failed") {
        return res.status(400).json({
            success: false,
            message: "Format JSON tidak valid"
        });
    }

    console.error(err);

    return res.status(500).json({
        success: false,
        message: "Terjadi kesalahan pada server. Silakan coba lagi."
    });
});

module.exports = app;
