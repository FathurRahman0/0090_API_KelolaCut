const bcrypt = require("bcrypt");
const { db } = require("../models");
const { AppError } = require("../utils/appError");
const {
    generateAccessToken,
    generateRefreshToken,
    verifyRefreshToken
} = require("../utils/jwt");

const toSafeUser = (user) => ({
    id_user: user.id_user,
    nama: user.nama,
    email: user.email
});

class AuthService {
    // Register Owner: hanya satu akun Owner yang diperbolehkan (FR-17)
    static async register({ nama, email, password }) {
        const t = await db.sequelize.transaction();
        try {
            const totalUsers = await db.User.count({ transaction: t });
            if (totalUsers > 0) {
                throw new AppError(
                    "Akun Owner sudah tersedia. Sistem hanya mengizinkan satu akun Owner, silakan login.",
                    409
                );
            }

            const password_hash = await bcrypt.hash(password, 10);
            const user = await db.User.create(
                { nama, email, password_hash },
                { transaction: t }
            );

            await t.commit();
            return toSafeUser(user);
        } catch (error) {
            await t.rollback();
            throw error;
        }
    }

    static async login({ email, password }) {
        const user = await db.User.findOne({ where: { email } });
        const invalid = new AppError("Email atau password salah.", 401);

        if (!user) throw invalid;

        const isPasswordValid = await bcrypt.compare(password, user.password_hash);
        if (!isPasswordValid) throw invalid;

        return {
            user: toSafeUser(user),
            accessToken: generateAccessToken(user),
            refreshToken: generateRefreshToken(user)
        };
    }

    // Menukar Refresh Token dengan Access Token baru (dan Refresh Token baru)
    static async refresh(refreshToken) {
        const invalid = new AppError(
            "Sesi sudah berakhir. Silakan login kembali.",
            401
        );

        let payload;
        try {
            payload = verifyRefreshToken(refreshToken);
        } catch (error) {
            throw invalid;
        }

        const user = await db.User.findByPk(payload.id_user);
        if (!user) throw invalid;

        return {
            accessToken: generateAccessToken(user),
            refreshToken: generateRefreshToken(user)
        };
    }

    static async me(idUser) {
        const user = await db.User.findByPk(idUser);
        if (!user) {
            throw new AppError("Akun tidak ditemukan.", 404);
        }
        return toSafeUser(user);
    }
}

module.exports = AuthService;