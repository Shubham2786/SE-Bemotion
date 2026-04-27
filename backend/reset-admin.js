/**
 * Admin Password Reset Script
 * Usage: node reset-admin.js "email@example.com" "newpassword"
 * This will UPDATE the password_hash for the given email to a fresh bcrypt hash.
 */
require('dotenv').config();
const { Pool } = require('pg');
const bcrypt = require('bcrypt');

const [,, email, newPassword] = process.argv;

if (!email || !newPassword) {
    console.log('Usage: node reset-admin.js "email@example.com" "newpassword"');
    process.exit(1);
}

const pool = new Pool({
    user:     process.env.DB_USER || 'postgres',
    host:     process.env.DB_HOST || 'localhost',
    database: process.env.DB_NAME || 'ems_db',
    password: process.env.DB_PASSWORD,
    port:     parseInt(process.env.DB_PORT) || 5432,
});

async function reset() {
    try {
        const hash = await bcrypt.hash(newPassword, 10);
        const res = await pool.query(
            'UPDATE users SET password_hash = $1 WHERE email = $2 RETURNING id, name, email, role',
            [hash, email]
        );
        if (res.rows.length === 0) {
            console.log(`❌ No user found with email: ${email}`);
        } else {
            const u = res.rows[0];
            console.log(`\n✅ Password reset successfully!`);
            console.log(`   Name  : ${u.name}`);
            console.log(`   Email : ${u.email}`);
            console.log(`   Role  : ${u.role}`);
            console.log(`\n➡️  You can now login with:`);
            console.log(`   Email   : ${email}`);
            console.log(`   Password: ${newPassword}\n`);
        }
    } catch (err) {
        console.error('Error:', err.message);
    } finally {
        await pool.end();
    }
}

reset();
