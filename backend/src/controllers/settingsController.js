const db = require('../config/db');

// GET /api/settings/default-shift
exports.getDefaultShift = async (req, res) => {
    try {
        const result = await db.query("SELECT value FROM global_settings WHERE key = 'default_shift'");
        if (result.rows.length === 0) {
            return res.json({ start_time: '09:00', end_time: '17:00' }); // Fallback
        }
        let val = result.rows[0].value;
        if (typeof val === 'string') {
            try { val = JSON.parse(val); } catch (e) { val = { start_time: '09:00', end_time: '17:00' }; }
        }
        res.json(val);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

// PUT /api/settings/default-shift
exports.updateDefaultShift = async (req, res) => {
    const { start_time, end_time } = req.body;
    if (!start_time || !end_time) {
        return res.status(400).json({ message: 'start_time and end_time are required.' });
    }

    try {
        const value = { start_time, end_time };
        const result = await db.query(
            `INSERT INTO global_settings (key, value) 
             VALUES ('default_shift', $1) 
             ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value 
             RETURNING value`,
            [value]
        );
        res.json({ message: 'Default shift updated successfully.', default_shift: result.rows[0].value });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};
