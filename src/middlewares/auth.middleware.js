const { verifyAccessToken } = require("../utils/jwt");

const authMiddleware = (req, res, next) => {
    const header = req.headers.authorization;

    if (!header || !header.startsWith("Bearer ")) {
        return res.status(401).json({
            success: false,
            message: "Akses ditolak. Silakan login terlebih dahulu."
        });
    }

    try {
        req.user = verifyAccessToken(header.split(" ")[1]);
        next();
    } catch (error) {
        return res.status(401).json({
            success: false,
            message: "Sesi tidak valid atau sudah berakhir."
        });
    }
};

module.exports = authMiddleware;
