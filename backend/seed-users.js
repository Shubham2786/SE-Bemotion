require('dotenv').config();
const { Pool } = require('pg');
const bcrypt = require('bcrypt');

const pool = new Pool({
    user:     process.env.DB_USER || 'postgres',
    host:     process.env.DB_HOST || 'localhost',
    database: process.env.DB_NAME || 'ems_db',
    password: process.env.DB_PASSWORD,
    port:     parseInt(process.env.DB_PORT) || 5433,
});

async function seed() {
    try {
        console.log('Creating Test Users...');
        
        // HR User
        const hrPassword = await bcrypt.hash('Hr@123', 10);
        await pool.query(
            'INSERT INTO users (name, email, password_hash, role) VALUES ($1, $2, $3, $4) ON CONFLICT (email) DO NOTHING',
            ['HR Manager', 'hr@bemotion.com', hrPassword, 'HR']
        );
        console.log('✅ HR user created (or already exists)');

        // Employee User
        const empPassword = await bcrypt.hash('Employee@123', 10);
        await pool.query(
            'INSERT INTO users (name, email, password_hash, role) VALUES ($1, $2, $3, $4) ON CONFLICT (email) DO NOTHING',
            ['John Employee', 'employee@bemotion.com', empPassword, 'Employee']
        );
        console.log('✅ Employee user created (or already exists)');

        console.log('\n--- Test Credentials ---');
        console.log('HR Login:');
        console.log('Email   : hr@bemotion.com');
        console.log('Password: Hr@123\n');
        
        console.log('Employee Login:');
        console.log('Email   : employee@bemotion.com');
        console.log('Password: Employee@123');

    } catch (err) {
        console.error('Error seeding users:', err.message);
    } finally {
        await pool.end();
    }
}

seed();
