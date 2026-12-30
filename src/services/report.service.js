const { Op } = require("sequelize");
const { db } = require("../models");
const { resolvePeriod, sumOf } = require("../utils/dateHelper");

class ReportService {
    // Laporan per periode: pemasukan, pengeluaran aktual, pembayaran gaji, dan ringkasan.
    // Gaji yang belum dibayar tidak punya catatan, sehingga tidak ikut terhitung.
    static async getReport(query = {}) {
        const { start, end } = resolvePeriod(query);
        const rentang = { [Op.gte]: start, [Op.lte]: end };

        const incomes = (
            await db.Income.findAll({
                where: { tanggal: rentang },
                order: [["tanggal", "DESC"], ["id_income", "DESC"]]
            })
        ).map((r) => r.toJSON());

        const expenses = (
            await db.Expense.findAll({
                where: { tanggal: rentang },
                order: [["tanggal", "DESC"], ["id_expense", "DESC"]]
            })
        ).map((r) => r.toJSON());

        const payments = (
            await db.SalaryPayment.findAll({
                where: { tanggal_pembayaran: rentang },
                include: [{ model: db.Barber, attributes: ["nama"] }],
                order: [["tanggal_pembayaran", "DESC"], ["id_salary_payment", "DESC"]]
            })
        ).map((row) => {
            const data = row.toJSON();
            const nama = data.Barber ? data.Barber.nama : null;
            delete data.Barber;
            return { ...data, nama };
        });

        const totalPemasukan = sumOf(incomes, "jumlah");
        const totalPengeluaran = sumOf(expenses, "jumlah");

        return {
            periode: { start, end },
            pemasukan: { total: totalPemasukan, items: incomes },
            pengeluaran: { total: totalPengeluaran, items: expenses },
            gaji: { total: sumOf(payments, "jumlah_gaji"), items: payments },
            ringkasan: {
                total_pemasukan: totalPemasukan,
                total_pengeluaran: totalPengeluaran,
                keuntungan_bersih: Math.round((totalPemasukan - totalPengeluaran) * 100) / 100
            }
        };
    }
}

module.exports = ReportService;
