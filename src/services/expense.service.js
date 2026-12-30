const { Op } = require("sequelize");
const { db } = require("../models");
const { AppError, toId } = require("../utils/appError");
const { optionalDate, sumOf } = require("../utils/dateHelper");

const TIDAK_DITEMUKAN = "Data pengeluaran tidak ditemukan";

// Relasi untuk mengetahui apakah pengeluaran berasal dari pembayaran gaji atau pembelian stok
const includeRelasi = [
    { model: db.SalaryPayment, attributes: ["id_salary_payment"], required: false },
    { model: db.StockMovement, attributes: ["id_movement"], required: false }
];

// Menandai asal pengeluaran: "gaji", "stok", atau null (pengeluaran biasa)
const toResponse = (expense) => {
    const data = expense.toJSON();
    let terhubung = null;
    if (data.SalaryPayment) terhubung = "gaji";
    else if (data.StockMovements && data.StockMovements.length > 0) terhubung = "stok";

    delete data.SalaryPayment;
    delete data.StockMovements;
    return { ...data, terhubung };
};

class ExpenseService {
    static getCategories() {
        return db.Expense.KATEGORI_OPERASIONAL;
    }

    // Filter: search (nama), kategori, start, end
    static async getAll({ search, kategori, start, end } = {}) {
        const conditions = [];
        const awal = optionalDate(start, "Tanggal awal");
        const akhir = optionalDate(end, "Tanggal akhir");

        if (awal && akhir && awal > akhir) {
            throw new AppError("Tanggal awal tidak boleh setelah tanggal akhir", 400);
        }
        if (awal) conditions.push({ tanggal: { [Op.gte]: awal } });
        if (akhir) conditions.push({ tanggal: { [Op.lte]: akhir } });
        if (search) conditions.push({ nama_pengeluaran: { [Op.iLike]: `%${search}%` } });
        if (kategori) conditions.push({ kategori });

        const rows = await db.Expense.findAll({
            where: { [Op.and]: conditions },
            include: includeRelasi,
            order: [["tanggal", "DESC"], ["id_expense", "DESC"]]
        });

        const items = rows.map(toResponse);
        return { total: sumOf(items, "jumlah"), items };
    }

    static async getById(id) {
        const expense = await db.Expense.findByPk(toId(id, "Data pengeluaran"), {
            include: includeRelasi
        });
        if (!expense) throw new AppError(TIDAK_DITEMUKAN, 404);
        return toResponse(expense);
    }

    static async create(idUser, payload) {
        if (
            typeof payload.kategori === "string" &&
            payload.kategori.trim().toLowerCase() === db.Expense.KATEGORI_GAJI.toLowerCase()
        ) {
            throw new AppError(
                "Kategori Gaji hanya dibuat oleh sistem melalui Pembayaran Gaji",
                403
            );
        }

        const expense = await db.Expense.create({
            id_user: idUser,
            nama_pengeluaran: payload.nama_pengeluaran,
            kategori: payload.kategori,
            jumlah: payload.jumlah,
            tanggal: payload.tanggal,
            metode_pembayaran: payload.metode_pembayaran || null,
            catatan: payload.catatan || null
        });
        return ExpenseService.getById(expense.id_expense);
    }

    // Aturan:
    // - pengeluaran dari gaji          -> tidak boleh diubah
    // - pengeluaran dari pembelian stok -> hanya nominal, tanggal, metode, dan keterangan
    static async update(id, payload) {
        const expense = await db.Expense.findByPk(toId(id, "Data pengeluaran"), {
            include: includeRelasi
        });
        if (!expense) throw new AppError(TIDAK_DITEMUKAN, 404);

        const { terhubung } = toResponse(expense);
        if (terhubung === "gaji" || expense.kategori === db.Expense.KATEGORI_GAJI) {
            throw new AppError(
                "Pengeluaran gaji tidak dapat diubah. Kelola melalui Pembayaran Gaji.",
                403
            );
        }

        const fields = {
            jumlah: payload.jumlah,
            tanggal: payload.tanggal,
            metode_pembayaran: payload.metode_pembayaran || null,
            catatan: payload.catatan || null
        };
        if (terhubung === null) {
            if (!payload.nama_pengeluaran || !payload.nama_pengeluaran.trim()) {
                throw new AppError("Nama pengeluaran wajib diisi", 400);
            }
            if (!payload.kategori || !payload.kategori.trim()) {
                throw new AppError("Kategori wajib dipilih", 400);
            }
            fields.nama_pengeluaran = payload.nama_pengeluaran.trim();
            fields.kategori = payload.kategori.trim();
        }

        await expense.update(fields);
        return ExpenseService.getById(expense.id_expense);
    }

    // Pengeluaran yang terhubung ke gaji atau stok tidak boleh dihapus langsung
    static async remove(id) {
        const expense = await db.Expense.findByPk(toId(id, "Data pengeluaran"), {
            include: includeRelasi
        });
        if (!expense) throw new AppError(TIDAK_DITEMUKAN, 404);

        const { terhubung } = toResponse(expense);
        if (terhubung === "gaji" || expense.kategori === db.Expense.KATEGORI_GAJI) {
            throw new AppError(
                "Pengeluaran gaji tidak dapat dihapus. Kelola melalui Pembayaran Gaji.",
                403
            );
        }
        if (terhubung === "stok") {
            throw new AppError(
                "Pengeluaran pembelian barang terhubung dengan stok dan tidak dapat dihapus.",
                403
            );
        }

        await expense.destroy();
        return { id_expense: expense.id_expense };
    }
}

module.exports = ExpenseService;
