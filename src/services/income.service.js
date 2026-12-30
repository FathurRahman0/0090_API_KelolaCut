const { Op } = require("sequelize");
const { db } = require("../models");
const { AppError, toId } = require("../utils/appError");
const { optionalDate, sumOf } = require("../utils/dateHelper");

const TIDAK_DITEMUKAN = "Data pemasukan tidak ditemukan";

class IncomeService {
    // Filter: search/sumber (nama sumber), start, end (rentang tanggal)
    static async getAll({ search, sumber, start, end } = {}) {
        const conditions = [];
        const awal = optionalDate(start, "Tanggal awal");
        const akhir = optionalDate(end, "Tanggal akhir");

        if (awal && akhir && awal > akhir) {
            throw new AppError("Tanggal awal tidak boleh setelah tanggal akhir", 400);
        }
        if (awal) conditions.push({ tanggal: { [Op.gte]: awal } });
        if (akhir) conditions.push({ tanggal: { [Op.lte]: akhir } });
        if (search) conditions.push({ sumber: { [Op.iLike]: `%${search}%` } });
        if (sumber) conditions.push({ sumber: { [Op.iLike]: sumber } });

        const rows = await db.Income.findAll({
            where: { [Op.and]: conditions },
            order: [["tanggal", "DESC"], ["id_income", "DESC"]]
        });

        const items = rows.map((r) => r.toJSON());
        return { total: sumOf(items, "jumlah"), items };
    }

    static async getById(id) {
        const income = await db.Income.findByPk(toId(id, "Data pemasukan"));
        if (!income) throw new AppError(TIDAK_DITEMUKAN, 404);
        return income.toJSON();
    }

    static async create(idUser, payload) {
        const income = await db.Income.create({
            id_user: idUser,
            sumber: payload.sumber,
            jumlah: payload.jumlah,
            tanggal: payload.tanggal,
            metode_pembayaran: payload.metode_pembayaran || null,
            catatan: payload.catatan || null
        });
        return income.toJSON();
    }

    static async update(id, payload) {
        const income = await db.Income.findByPk(toId(id, "Data pemasukan"));
        if (!income) throw new AppError(TIDAK_DITEMUKAN, 404);

        await income.update({
            sumber: payload.sumber,
            jumlah: payload.jumlah,
            tanggal: payload.tanggal,
            metode_pembayaran: payload.metode_pembayaran || null,
            catatan: payload.catatan || null
        });
        return income.toJSON();
    }

    static async remove(id) {
        const income = await db.Income.findByPk(toId(id, "Data pemasukan"));
        if (!income) throw new AppError(TIDAK_DITEMUKAN, 404);

        await income.destroy();
        return { id_income: income.id_income };
    }
}

module.exports = IncomeService;
