/**
 * Diagnostic Script for BeMotion EMS Login Issue
 * Run with: node diagnose.js
 */
require('dotenv').config();
const { Pool } = require('pg');
const bcrypt = require('bcrypt');

console.log('\n=== STEP 1: Environment Variables ===');
console.log('PORT        :', process.env.PORT ?? '❌ MISSING');
console.log('DB_USER     :', process.env.DB_USER ?? '❌ MISSING');
console.log('DB_HOST     :', process.env.DB_HOST ?? '❌ MISSING');
console.log('DB_NAME     :', process.env.DB_NAME ?? '❌ MISSING');
console.log('DB_PASSWORD :', process.env.DB_PASSWORD ? '✅ SET' : '❌ MISSING');
console.log('DB_PORT     :', process.env.DB_PORT ?? '❌ MISSING');
console.log('JWT_SECRET  :', process.env.JWT_SECRET ? '✅ SET' : '❌ MISSING');

const pool = new Pool({
    user:     process.env.DB_USER || 'postgres',
    host:     process.env.DB_HOST || 'localhost',
    database: process.env.DB_NAME || 'ems_db',
    password: process.env.DB_PASSWORD,
    port:     parseInt(process.env.DB_PORT) || 5432,
});

async function run() {
    console.log('\n=== STEP 2: Database Connection ===');
    try {
        const client = await pool.connect();
        console.log('✅ Connected to PostgreSQL successfully!');
        client.release();
    } catch (err) {
        console.error('❌ DB Connection FAILED:', err.message);
        console.log('\n📌 Fix: Check DB_PASSWORD in your .env file matches your PostgreSQL password.');
        process.exit(1);
    }

    console.log('\n=== STEP 3: Check Users Table ===');
    try {
        const res = await pool.query('SELECT id, name, email, role, password_hash FROM users LIMIT 10');
        if (res.rows.length === 0) {
            console.log('❌ No users found in the database!');
        } else {
            console.log(`✅ Found ${res.rows.length} user(s):`);
            res.rows.forEach(u => {
                const hashOk = u.password_hash && u.password_hash.startsWith('$2');
                console.log(`   - [${u.role}] ${u.name} <${u.email}> | Hash: ${hashOk ? '✅ bcrypt' : '❌ NOT a bcrypt hash — plain text?'}`);
            });
        }
    } catch (err) {
        console.error('❌ Cannot query users:', err.message);
        process.exit(1);
    }

    console.log('\n=== STEP 4: Bcrypt Verification Test ===');
    const testEmail = process.argv[2];
    const testPassword = process.argv[3];

    if (!testEmail || !testPassword) {
        console.log('ℹ️  To test password: node diagnose.js "your@email.com" "yourpassword"');
    } else {
        const res = await pool.query('SELECT * FROM users WHERE email = $1', [testEmail]);
        if (res.rows.length === 0) {
            console.log(`❌ No user found with email: ${testEmail}`);
        } else {
            const user = res.rows[0];
            const isMatch = await bcrypt.compare(testPassword, user.password_hash);
            console.log(`Email    : ${testEmail}`);
            console.log(`Role     : ${user.role}`);
            console.log(`Hash     : ${user.password_hash.substring(0, 30)}...`);
            console.log(`Password Match: ${isMatch ? '✅ CORRECT — login should work!' : '❌ WRONG — password does not match the stored hash.'}`);
            if (!isMatch) {
                console.log('\n📌 Fix: The password you inserted does not match what you are typing.');
                console.log('   Run the reset script: node reset-admin.js "your@email.com" "newpassword"');
            }
        }
    }

    await pool.end();
    console.log('\n=== Diagnosis Complete ===\n');
}

run().catch(err => {
    console.error('Fatal error:', err.message);
    process.exit(1);
});
