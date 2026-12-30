const { Op } = require("sequelize");
const { db } = require("../models");
const { AppError, toId } = require("../utils/appError");
const { todayStr, firstDayOfNextMonth } = require("../utils/dateHelper");

const TIDAK_DITEMUKAN = "Karyawan tidak ditemukan";

class BarberService {
    // Gaji yang berlaku pada suatu tanggal, dihitung dari riwayat gaji:
    // - ada perubahan yang sudah berlaku  -> gaji baru terakhir yang berlaku
    // - belum ada yang berlaku            -> gaji sebelumnya dari perubahan pertama
    // - tidak ada riwayat sama sekali     -> gaji awal pada data karyawan
    static hitungGaji(barber, histories, tanggal) {
        const urut = [...histories].sort(
            (a, b) =>
                a.tanggal_berlaku.localeCompare(b.tanggal_berlaku) ||
                a.id_salary_history - b.id_salary_history
        );
        const berlaku = urut.filter((h) => h.tanggal_berlaku <= tanggal);

        if (berlaku.length > 0) return Number(berlaku[berlaku.length - 1].gaji_baru);
        if (urut.length > 0) return Number(urut[0].gaji_sebelumnya);
        return Number(barber.gaji_sekarang);
    }

    static async getGajiBerlaku(barber, tanggal, transaction = null) {
        const histories = await db.SalaryHistory.findAll({
            where: { id_barber: barber.id_barber },
            transaction
        });
        return BarberService.hitungGaji(barber, histories, tanggal);
    }

    // Bentuk response: gaji_sekarang selalu berisi gaji yang berlaku hari ini
    static async toResponse(barber, histories, transaction = null) {
        const gajiHariIni = BarberService.hitungGaji(barber, histories, todayStr());

        if (Number(barber.gaji_sekarang) !== gajiHariIni) {
            await barber.update({ gaji_sekarang: gajiHariIni }, { transaction });
        }
        return barber.toJSON();
    }

    static async getAll({ search, status } = {}) {
        const where = {};
        if (search) where.nama = { [Op.iLike]: `%${search}%` };
        if (status === "aktif") where.status_aktif = true;
        if (status === "nonaktif") where.status_aktif = false;

        const barbers = await db.Barber.findAll({
            where,
            order: [["status_aktif", "DESC"], ["nama", "ASC"]]
        });

        const ids = barbers.map((b) => b.id_barber);
        const histories = ids.length
            ? await db.SalaryHistory.findAll({ where: { id_barber: ids } })
            : [];

        const result = [];
        for (const barber of barbers) {
            const own = histories.filter((h) => h.id_barber === barber.id_barber);
            result.push(await BarberService.toResponse(barber, own));
        }
        return result;
    }

    static async getById(id) {
        const barber = await db.Barber.findByPk(toId(id, "Karyawan"));
        if (!barber) throw new AppError(TIDAK_DITEMUKAN, 404);

        const histories = await db.SalaryHistory.findAll({
            where: { id_barber: barber.id_barber }
        });
        return BarberService.toResponse(barber, histories);
    }

    static async create(idUser, payload) {
        // Gaji awal selalu Rp3.000.000 (nilai bawaan model)
        const barber = await db.Barber.create({
            id_user: idUser,
            nama: payload.nama,
            no_telepon: payload.no_telepon || null,
            alamat: payload.alamat || null,
            foto: payload.foto || null,
            tanggal_bergabung: payload.tanggal_bergabung
        });
        return barber.toJSON();
    }

    static async update(id, payload) {
        const barber = await db.Barber.findByPk(toId(id, "Karyawan"));
        if (!barber) throw new AppError(TIDAK_DITEMUKAN, 404);

        const fields = {
            nama: payload.nama,
            no_telepon: payload.no_telepon || null,
            alamat: payload.alamat || null,
            foto: payload.foto || null,
            tanggal_bergabung: payload.tanggal_bergabung
        };
        if (typeof payload.status_aktif === "boolean") {
            fields.status_aktif = payload.status_aktif;
        }

        await barber.update(fields);
        return BarberService.getById(barber.id_barber);
    }

    static async updateStatus(id, statusAktif) {
        const barber = await db.Barber.findByPk(toId(id, "Karyawan"));
        if (!barber) throw new AppError(TIDAK_DITEMUKAN, 404);

        await barber.update({ status_aktif: statusAktif });
        return BarberService.getById(barber.id_barber);
    }

    // Hapus: jika punya riwayat gaji atau pembayaran -> nonaktif, jika tidak -> hapus permanen
    static async remove(id) {
        const t = await db.sequelize.transaction();
        try {
            const barber = await db.Barber.findByPk(toId(id, "Karyawan"), {
                transaction: t,
                lock: t.LOCK.UPDATE
            });
            if (!barber) throw new AppError(TIDAK_DITEMUKAN, 404);

            const totalRiwayat = await db.SalaryHistory.count({
                where: { id_barber: barber.id_barber },
                transaction: t
            });
            const totalPembayaran = await db.SalaryPayment.count({
                where: { id_barber: barber.id_barber },
                transaction: t
            });

            let dinonaktifkan = false;
            if (totalRiwayat + totalPembayaran > 0) {
                await barber.update({ status_aktif: false }, { transaction: t });
                dinonaktifkan = true;
            } else {
                await barber.destroy({ transaction: t });
            }

            await t.commit();
            return { id_barber: barber.id_barber, dinonaktifkan };
        } catch (error) {
            await t.rollback();
            throw error;
        }
    }

    // Ubah gaji: berlaku mulai tanggal 1 bulan berikutnya
    static async changeSalary(id, { gaji_baru, tanggal_perubahan }) {
        const t = await db.sequelize.transaction();
        try {
            const barber = await db.Barber.findByPk(toId(id, "Karyawan"), {
                transaction: t,
                lock: t.LOCK.UPDATE
            });
            if (!barber) throw new AppError(TIDAK_DITEMUKAN, 404);

            const tanggal = tanggal_perubahan || todayStr();
            const tanggalBerlaku = firstDayOfNextMonth(tanggal);

            const histories = await db.SalaryHistory.findAll({
                where: { id_barber: barber.id_barber },
                transaction: t
            });

            const gajiSebelumnya = BarberService.hitungGaji(barber, histories, tanggal);
            const gajiPadaBerlaku = BarberService.hitungGaji(barber, histories, tanggalBerlaku);

            if (Number(gaji_baru) === gajiPadaBerlaku) {
                throw new AppError("Nominal gaji baru sama dengan gaji yang berlaku.", 400);
            }

            const riwayat = await db.SalaryHistory.create(
                {
                    id_barber: barber.id_barber,
                    gaji_sebelumnya: gajiSebelumnya,
                    gaji_baru,
                    tanggal_perubahan: tanggal,
                    tanggal_berlaku: tanggalBerlaku
                },
                { transaction: t }
            );

            await t.commit();
            return riwayat.toJSON();
        } catch (error) {
            await t.rollback();
            throw error;
        }
    }

    static async getSalaryHistory(id) {
        const barber = await db.Barber.findByPk(toId(id, "Karyawan"));
        if (!barber) throw new AppError(TIDAK_DITEMUKAN, 404);

        const histories = await db.SalaryHistory.findAll({
            where: { id_barber: barber.id_barber },
            order: [["tanggal_berlaku", "DESC"], ["id_salary_history", "DESC"]]
        });

        const gajiBerlaku = BarberService.hitungGaji(barber, histories, todayStr());

        return {
            id_barber: barber.id_barber,
            nama: barber.nama,
            gaji_berlaku: gajiBerlaku,
            riwayat: histories.map((h) => h.toJSON())
        };
    }
}

module.exports = BarberService;
