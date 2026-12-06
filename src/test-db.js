
const db = require("./config/db");

async function testDatabase() {
    try {
        const [result] = await db.query("SELECT NOW() AS waktu");

        console.log("================================");
        console.log("KONEKSI DATABASE BERHASIL");
        console.log("Database: madura_mart");
        console.log("Waktu server:", result[0].waktu);
        console.log("================================");

    } catch (error) {
        console.error("KONEKSI DATABASE GAGAL");
        console.error(error.message);
    } finally {
        await db.end();
    }
}

testDatabase();
