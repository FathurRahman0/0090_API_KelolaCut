const { Op } = require("sequelize");
const { db } = require("../models");
const { AppError } = require("../utils/appError");
const BarberService = require("./barber.service");
const { todayStr, lastDayOfMonth, sumOf } = require("../utils/dateHelper");

const periodeToDate = (periode) => `${periode}-01`;

class SalaryPaymentService {
    // Daftar karyawan beserta gaji yang berlaku dan status pembayaran pada satu periode.
    // Karyawan yang belum dibayar tampil "Belum Dibayar" tanpa membuat catatan apa pun.
    static async overview(periode) {
        const periodeDate = periodeToDate(periode);
        const akhirPeriode = lastDayOfMonth(periodeDate);

        const barbers = await db.Barber.findAll({ order: [["nama", "ASC"]] });
        const histories = await db.SalaryHistory.findAll();
        const payments = await db.SalaryPayment.findAll({
            where: { periode_gaji: periodeDate }
        });

        const items = [];
        for (const barber of barbers) {
            const payment = payments.find((p) => p.id_barber === barber.id_barber);
            const layak = barber.status_aktif && barber.tanggal_bergabung <= akhirPeriode;
            if (!payment && !layak) continue;

            const own = histories.filter((h) => h.id_barber === barber.id_barber);
            items.push({
                id_barber: barber.id_barber,
                nama: barber.nama,
                foto: barber.foto,
                status_aktif: barber.status_aktif,
                periode,
                gaji: payment
                    ? Number(payment.jumlah_gaji)
                    : BarberService.hitungGaji(barber, own, periodeDate),
                status: payment ? "Sudah Dibayar" : "Belum Dibayar",
                id_salary_payment: payment ? payment.id_salary_payment : null,
                tanggal_pembayaran: payment ? payment.tanggal_pembayaran : null
            });
        }

        const sudah = items.filter((i) => i.status === "Sudah Dibayar");
        return {
            periode,
            ringkasan: {
                total_dibayar: sumOf(sudah, "gaji"),
                jumlah_sudah_dibayar: sudah.length,
                jumlah_belum_dibayar: items.length - sudah.length
            },
            items
        };
    }

    // Konfirmasi pembayaran: menyimpan catatan pembayaran dan satu pengeluaran Gaji
    // dalam satu transaksi (berhasil bersamaan atau batal bersamaan).
    static async create(idUser, { id_barber, periode, tanggal_pembayaran }) {
        const t = await db.sequelize.transaction();
        try {
            const barber = await db.Barber.findByPk(id_barber, {
                transaction: t,
                lock: t.LOCK.UPDATE
            });
            if (!barber) throw new AppError("Karyawan tidak ditemukan", 404);
            if (!barber.status_aktif) {
                throw new AppError("Karyawan tidak aktif, gaji tidak dapat dibayarkan.", 400);
            }

            const periodeDate = periodeToDate(periode);
            if (barber.tanggal_bergabung > lastDayOfMonth(periodeDate)) {
                throw new AppError(
                    "Periode gaji sebelum tanggal mulai bekerja karyawan.",
                    400
                );
            }

            const sudahAda = await db.SalaryPayment.findOne({
                where: { id_barber, periode_gaji: periodeDate },
                transaction: t
            });
            if (sudahAda) {
                throw new AppError(
                    "Pembayaran gaji untuk karyawan dan periode ini sudah tercatat.",
                    409
                );
            }

            const jumlah = await BarberService.getGajiBerlaku(barber, periodeDate, t);
            const tanggal = tanggal_pembayaran || todayStr();

            const expense = await db.Expense.create(
                {
                    id_user: idUser,
                    nama_pengeluaran: `Gaji ${barber.nama} periode ${periode}`,
                    kategori: db.Expense.KATEGORI_GAJI,
                    jumlah,
                    tanggal
                },
                { transaction: t }
            );

            const payment = await db.SalaryPayment.create(
                {
                    id_barber,
                    id_expense: expense.id_expense,
                    periode_gaji: periodeDate,
                    jumlah_gaji: jumlah,
                    status: "Sudah Dibayar",
                    tanggal_pembayaran: tanggal
                },
                { transaction: t }
            );

            await t.commit();
            return { ...payment.toJSON(), nama: barber.nama, pengeluaran: expense.toJSON() };
        } catch (error) {
            await t.rollback();
            throw error;
        }
    }

    // Riwayat pembayaran. Filter: periode (YYYY-MM), barberId, search (nama karyawan)
    static async getAll({ periode, barberId, search } = {}) {
        const where = {};
        if (periode) where.periode_gaji = periodeToDate(periode);
        if (barberId) where.id_barber = Number(barberId);

        const barberInclude = { model: db.Barber, attributes: ["id_barber", "nama"] };
        if (search) barberInclude.where = { nama: { [Op.iLike]: `%${search}%` } };

        const rows = await db.SalaryPayment.findAll({
            where,
            include: [barberInclude],
            order: [["periode_gaji", "DESC"], ["id_salary_payment", "DESC"]]
        });

        const items = rows.map((row) => {
            const data = row.toJSON();
            const nama = data.Barber ? data.Barber.nama : null;
            delete data.Barber;
            return { ...data, nama };
        });

        return { total: sumOf(items, "jumlah_gaji"), items };
    }
}

module.exports = SalaryPaymentService;
