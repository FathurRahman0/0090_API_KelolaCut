const AuthService = require("../services/auth.service");
const { sendError } = require("../utils/appError");

const register = async (req, res) => {
    try {
        const { nama, email, password } = req.body;
        const user = await AuthService.register({ nama, email, password });
        return res.status(201).json({ success: true, message: "Registrasi berhasil.", data: user });
    } catch (error) {
        return sendError(res, error);
    }
};

const login = async (req, res) => {
    try {
        const { email, password } = req.body;
        const result = await AuthService.login({ email, password });
        return res.status(200).json({ success: true, message: "Login berhasil.", data: result });
    } catch (error) {
        return sendError(res, error);
    }
};

const refresh = async (req, res) => {
    try {
        const result = await AuthService.refresh(req.body.refreshToken);
        return res.status(200).json({ success: true, message: "Sesi diperbarui.", data: result });
    } catch (error) {
        return sendError(res, error);
    }
};

// Token disimpan di perangkat, jadi server hanya mengonfirmasi logout.
const logout = async (req, res) => {
    return res.status(200).json({ success: true, message: "Logout berhasil." });
};

const me = async (req, res) => {
    try {
        const user = await AuthService.me(req.user.id_user);
        return res.status(200).json({ success: true, message: "Data akun Owner.", data: user });
    } catch (error) {
        return sendError(res, error);
    }
};

module.exports = { register, login, refresh, logout, me };
