const { Op, where: sqlWhere, col } = require("sequelize");
const { db } = require("../models");
const {
    resolvePeriod,
    firstDayOfMonth,
    lastDayOfMonth,
    diffInDays,
    sumOf
} = require("../utils/dateHelper");

// Mengelompokkan pemasukan: per hari jika rentang <= 62 hari, selain itu per bulan
const buildChart = (incomes, start, end) => {
    const perHari = diffInDays(start, end) <= 62;
    const grup = {};

    for (const row of incomes) {
        const label = perHari ? row.tanggal : row.tanggal.slice(0, 7);
        grup[label] = (grup[label] || 0) + Number(row.jumlah);
    }

    return Object.keys(grup)
        .sort()
        .map((label) => ({ label, total: Math.round(grup[label] * 100) / 100 }));
};

class DashboardService {
    static async getSummary(query = {}) {
        const { start, end } = resolvePeriod(query);
        const rentang = { [Op.gte]: start, [Op.lte]: end };

        const incomes = await db.Income.findAll({
            where: { tanggal: rentang },
            attributes: ["tanggal", "jumlah"],
            raw: true
        });
        const expenses = await db.Expense.findAll({
            where: { tanggal: rentang },
            attributes: ["jumlah"],
            raw: true
        });
        const payments = await db.SalaryPayment.findAll({
            where: { tanggal_pembayaran: rentang },
            attributes: ["jumlah_gaji"],
            raw: true
        });

        const totalPemasukan = sumOf(incomes, "jumlah");
        const totalPengeluaran = sumOf(expenses, "jumlah");

        // Gaji yang belum dibayar dihitung untuk periode bulan dari tanggal akhir
        const periodeAcuan = firstDayOfMonth(end);
        const barbersAktif = await db.Barber.findAll({
            where: { status_aktif: true },
            attributes: ["id_barber", "tanggal_bergabung"],
            raw: true
        });
        const dibayarAcuan = await db.SalaryPayment.findAll({
            where: { periode_gaji: periodeAcuan },
            attributes: ["id_barber"],
            raw: true
        });
        const sudahDibayar = new Set(dibayarAcuan.map((p) => p.id_barber));
        const akhirAcuan = lastDayOfMonth(periodeAcuan);
        const belumDibayar = barbersAktif.filter(
            (b) => b.tanggal_bergabung <= akhirAcuan && !sudahDibayar.has(b.id_barber)
        ).length;

        const totalBarang = await db.Inventory.count({ where: { status_aktif: true } });
        const stokRendah = await db.Inventory.findAll({
            where: {
                status_aktif: true,
                [Op.and]: [sqlWhere(col("jumlah_stok"), "<=", col("stok_minimum"))]
            },
            attributes: ["id_item", "nama_barang", "jumlah_stok", "stok_minimum", "satuan"],
            order: [["nama_barang", "ASC"]],
            raw: true
        });

        return {
            periode: { start, end },
            total_pemasukan: totalPemasukan,
            total_pengeluaran: totalPengeluaran,
            keuntungan_bersih: Math.round((totalPemasukan - totalPengeluaran) * 100) / 100,
            ringkasan_gaji: {
                total_dibayar: sumOf(payments, "jumlah_gaji"),
                jumlah_sudah_dibayar: payments.length,
                periode_acuan: periodeAcuan.slice(0, 7),
                jumlah_belum_dibayar: belumDibayar
            },
            jumlah_karyawan_aktif: barbersAktif.length,
            total_jenis_barang: totalBarang,
            stok_rendah: stokRendah,
            grafik_pendapatan: buildChart(incomes, start, end)
        };
    }
}

module.exports = DashboardService;
