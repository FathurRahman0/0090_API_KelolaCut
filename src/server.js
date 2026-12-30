
require("dotenv").config();

const app = require("./app");
const { connectDB } = require("./models");

const PORT = process.env.PORT || 3000;

const startServer = async () => {
    try {
        await connectDB();

        if (!process.env.VERCEL) {
            app.listen(PORT, () => {
                console.log(`KelolaCut API running on port ${PORT}`);
            });
        }
    } catch (error) {
        console.error("Server gagal dijalankan karena database tidak tersedia.");
        process.exit(1);
    }
};

startServer();

module.exports = app;
