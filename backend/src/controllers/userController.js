const db = require('../config/db');

exports.getAllEmployees = async (req, res) => {
    try {
        const result = await db.query(`
            SELECT id, name, email, role, employee_id, phone_number, department, designation, 
            work_mode, created_at, joining_date, employment_type 
            FROM users ORDER BY id ASC
        `);
        res.json(result.rows);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

exports.getEmployeeById = async (req, res) => {
    const { id } = req.params;
    try {
        const result = await db.query(
            `SELECT id, name, email, role, employee_id, phone_number, address, gender, dob, 
            department, designation, emergency_contact_name, emergency_contact_number, 
            profile_image_url, work_mode, reporting_manager_id, joining_date, employment_type, created_at 
            FROM users WHERE id = $1`,
            [id]
        );
        if (result.rows.length === 0) return res.status(404).json({ message: 'User not found' });
        res.json(result.rows[0]);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

exports.updateEmployee = async (req, res) => {
    const { id } = req.params;
    const { 
        name, email, role, department, designation, 
        work_mode, reporting_manager_id, joining_date, employment_type 
    } = req.body;
    try {
        await db.query(
            `UPDATE users SET 
                name = COALESCE($1, name), 
                email = COALESCE($2, email), 
                role = COALESCE($3, role),
                department = COALESCE($4, department),
                designation = COALESCE($5, designation),
                work_mode = COALESCE($6, work_mode),
                reporting_manager_id = COALESCE($7, reporting_manager_id),
                joining_date = COALESCE($8, joining_date),
                employment_type = COALESCE($9, employment_type)
            WHERE id = $10`,
            [
                name, email, role, 
                department || null, designation || null, work_mode || null, 
                reporting_manager_id || null, 
                joining_date === '' ? null : joining_date, 
                employment_type || null, 
                id
            ]
        );
        res.json({ message: 'User updated successfully' });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

exports.deleteEmployee = async (req, res) => {
    const { id } = req.params;
    try {
        await db.query('DELETE FROM users WHERE id = $1', [id]);
        res.json({ message: 'User deleted successfully' });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

