const db = require('../config/db');

// POST /api/breaks/start
exports.startBreak = async (req, res) => {
    const userId = req.user.id;
    const today = new Date().toISOString().split('T')[0];

    try {
        // Get today's attendance session
        const session = await db.query(
            'SELECT * FROM attendance WHERE user_id = $1 AND date = $2',
            [userId, today]
        );

        if (session.rows.length === 0)
            return res.status(400).json({ message: 'You have not clocked in today.' });

        const attendance = session.rows[0];

        if (attendance.clock_out)
            return res.status(400).json({ message: 'You have already clocked out. Cannot start a break.' });

        // Rule: Prevent multiple overlapping breaks
        const existingBreak = await db.query(
            'SELECT id FROM breaks WHERE attendance_id = $1 AND end_time IS NULL',
            [attendance.id]
        );

        if (existingBreak.rows.length > 0)
            return res.status(400).json({ message: 'You already have an active break. Please end it first.' });

        const result = await db.query(
            'INSERT INTO breaks (attendance_id, start_time) VALUES ($1, $2) RETURNING *',
            [attendance.id, new Date()]
        );

        res.status(201).json({ message: 'Break started.', breakSession: result.rows[0] });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

// POST /api/breaks/end
exports.endBreak = async (req, res) => {
    const userId = req.user.id;
    const today = new Date().toISOString().split('T')[0];

    try {
        // Get today's attendance session
        const session = await db.query(
            'SELECT * FROM attendance WHERE user_id = $1 AND date = $2',
            [userId, today]
        );

        if (session.rows.length === 0)
            return res.status(400).json({ message: 'No active attendance session found.' });

        const attendance = session.rows[0];

        // Find the active (unended) break
        const activeBreak = await db.query(
            'SELECT * FROM breaks WHERE attendance_id = $1 AND end_time IS NULL',
            [attendance.id]
        );

        if (activeBreak.rows.length === 0)
            return res.status(400).json({ message: 'No active break found to end.' });

        const breakRecord = activeBreak.rows[0];
        const now = new Date();
        const startTime = new Date(breakRecord.start_time);
        const durationMinutes = Math.round((now - startTime) / (1000 * 60));

        const result = await db.query(
            'UPDATE breaks SET end_time = $1, duration_minutes = $2 WHERE id = $3 RETURNING *',
            [now, durationMinutes, breakRecord.id]
        );

        res.json({ message: `Break ended. Duration: ${durationMinutes} minutes.`, breakSession: result.rows[0] });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

// GET /api/breaks/today
exports.getTodayBreaks = async (req, res) => {
    const userId = req.user.id;
    const today = new Date().toISOString().split('T')[0];

    try {
        const session = await db.query(
            'SELECT id FROM attendance WHERE user_id = $1 AND date = $2',
            [userId, today]
        );
        if (session.rows.length === 0) return res.json([]);

        const breaks = await db.query(
            'SELECT * FROM breaks WHERE attendance_id = $1 ORDER BY start_time ASC',
            [session.rows[0].id]
        );
        res.json(breaks.rows);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};
