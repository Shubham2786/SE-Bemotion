require('dotenv').config();
const { Pool } = require('pg');

const pool = new Pool({
    user:     process.env.DB_USER,
    host:     process.env.DB_HOST,
    database: process.env.DB_NAME,
    password: process.env.DB_PASSWORD,
    port:     parseInt(process.env.DB_PORT),
});

async function run() {
    console.log('\n=== Users Table Columns ===');
    const cols = await pool.query(
        "SELECT column_name, data_type FROM information_schema.columns WHERE table_name = 'users' ORDER BY ordinal_position"
    );
    cols.rows.forEach(c => console.log(' -', c.column_name, '(', c.data_type, ')'));

    console.log('\n=== Sample User Data (first row) ===');
    const users = await pool.query('SELECT * FROM users LIMIT 3');
    users.rows.forEach(u => console.log(JSON.stringify(u)));

    await pool.end();
}

run().catch(e => { console.error('Error:', e.message); process.exit(1); });
