const db = require('../config/db');

// POST /api/leave  — Employee applies for leave
exports.applyLeave = async (req, res) => {
    const { start_date, end_date, reason } = req.body;
    const userId = req.user.id;

    if (!start_date || !end_date) {
        return res.status(400).json({ message: 'Start date and end date are required.' });
    }
    if (new Date(start_date) > new Date(end_date)) {
        return res.status(400).json({ message: 'Start date cannot be after end date.' });
    }

    try {
        // Rule: Prevent overlapping leave requests (pending or approved)
        const overlap = await db.query(`
            SELECT id FROM leave_requests
            WHERE user_id = $1
              AND status IN ('pending', 'approved')
              AND NOT ($3::date < start_date OR $2::date > end_date)
        `, [userId, start_date, end_date]);

        if (overlap.rows.length > 0)
            return res.status(400).json({ message: 'You already have a leave request that overlaps with these dates.' });

        const result = await db.query(
            'INSERT INTO leave_requests (user_id, start_date, end_date, reason) VALUES ($1, $2, $3, $4) RETURNING *',
            [userId, start_date, end_date, reason]
        );
        res.status(201).json({ message: 'Leave request submitted.', leave: result.rows[0] });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

// GET /api/leave/my  — Employee sees own leave history
exports.getMyLeave = async (req, res) => {
    const userId = req.user.id;
    try {
        const result = await db.query(
            'SELECT * FROM leave_requests WHERE user_id = $1 ORDER BY created_at DESC',
            [userId]
        );
        res.json(result.rows);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

// GET /api/leave  — HR/Admin sees all leave requests
exports.getAllLeave = async (req, res) => {
    try {
        const result = await db.query(`
            SELECT lr.*, u.name, u.email
            FROM leave_requests lr
            JOIN users u ON lr.user_id = u.id
            ORDER BY lr.created_at DESC
        `);
        res.json(result.rows);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

// PATCH /api/leave/:id/status  — HR/Admin approves or rejects
exports.updateLeaveStatus = async (req, res) => {
    const { id } = req.params;
    const { status } = req.body;

    if (!['approved', 'rejected'].includes(status)) {
        return res.status(400).json({ message: "Status must be 'approved' or 'rejected'." });
    }

    try {
        const result = await db.query(
            'UPDATE leave_requests SET status = $1 WHERE id = $2 RETURNING *',
            [status, id]
        );
        if (result.rows.length === 0) return res.status(404).json({ message: 'Leave request not found.' });
        res.json({ message: `Leave request ${status}.`, leave: result.rows[0] });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};
