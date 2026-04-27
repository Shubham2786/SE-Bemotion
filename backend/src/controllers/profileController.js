const db = require('../config/db');

exports.getProfile = async (req, res) => {
    try {
        const result = await db.query(
            `SELECT id, name, email, role, employee_id, phone_number, address, gender, dob, 
            department, designation, emergency_contact_name, emergency_contact_number, 
            profile_image_url, work_mode, reporting_manager_id, joining_date, employment_type 
            FROM users WHERE id = $1`, [req.user.id]
        );
        if (result.rows.length === 0) return res.status(404).json({ message: 'Profile not found' });
        res.json(result.rows[0]);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

exports.updateProfile = async (req, res) => {
    // End-users can only update their contact details, not job metadata
    const { 
        phone_number, address, emergency_contact_name, emergency_contact_number, 
        gender, dob 
    } = req.body;
    
    try {
        const result = await db.query(
            `UPDATE users SET 
                phone_number = COALESCE($1, phone_number),
                address = COALESCE($2, address),
                emergency_contact_name = COALESCE($3, emergency_contact_name),
                emergency_contact_number = COALESCE($4, emergency_contact_number),
                gender = COALESCE($5, gender),
                dob = COALESCE($6, dob)
            WHERE id = $7 RETURNING *`,
            [
                phone_number || null, 
                address || null, 
                emergency_contact_name || null, 
                emergency_contact_number || null, 
                gender || null, 
                dob === '' ? null : dob, 
                req.user.id
            ]
        );
        
        // Remove hashed password from response payload
        const user = result.rows[0];
        delete user.password_hash;

        res.json({ message: 'Profile basic information updated successfully', profile: user });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

exports.uploadImageResult = async (req, res) => {
    if (!req.file) return res.status(400).json({ message: 'No file uploaded' });
    const url = `/uploads/${req.file.filename}`;
    try {
        await db.query(`UPDATE users SET profile_image_url = $1 WHERE id = $2`, [url, req.user.id]);
        res.json({ message: 'Image uploaded successfully', url });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};
