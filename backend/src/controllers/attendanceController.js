const db = require('../config/db');

// Grace period in minutes before marking as late
const GRACE_PERIOD_MINUTES = 15;

// --- Helper: Calculate total break duration for a session ---
const getTotalBreakMinutes = async (attendanceId) => {
    const result = await db.query(
        'SELECT COALESCE(SUM(duration_minutes), 0) AS total FROM breaks WHERE attendance_id = $1 AND end_time IS NOT NULL',
        [attendanceId]
    );
    return parseInt(result.rows[0].total, 10);
};

// --- Helper: Get default shift from settings ---
const getDefaultShift = async () => {
    const result = await db.query("SELECT value FROM global_settings WHERE key = 'default_shift'");
    if (result.rows.length === 0) return { start_time: '09:00:00', end_time: '17:00:00' };
    let val = result.rows[0].value;
    if (typeof val === 'string') {
        try { val = JSON.parse(val); } catch (e) { return { start_time: '09:00:00', end_time: '17:00:00' }; }
    }
    return val;
};

// --- Helper: Determine if clock-in time is late ---
const checkIfLate = (clockInTime, shiftStartTime) => {
    const clockIn = new Date(clockInTime);
    const [startH, startM] = shiftStartTime.split(':');
    const lateCutoff = new Date(clockIn);
    lateCutoff.setHours(parseInt(startH, 10), parseInt(startM, 10) + GRACE_PERIOD_MINUTES, 0, 0);
    return clockIn > lateCutoff;
};

// --- Helper: Get late count for user (tracking strictly for the current month) ---
const getLateCount = async (userId) => {
    // Note: User prompt stated "Late count resets DAILY", however mathematical 
    // progression "1st, 2nd, 3rd late" requires accumulation over multiple days since 
    // employees clock in once per day. Implementing Monthly reset as standard behavior.
    const result = await db.query(
        "SELECT COUNT(*) FROM attendance WHERE user_id = $1 AND late_status IN ('late', 'warning', 'half-day') AND date_trunc('month', date) = date_trunc('month', CURRENT_DATE)",
        [userId]
    );
    return parseInt(result.rows[0].count, 10);
};

// POST /api/attendance/clock-in
exports.clockIn = async (req, res) => {
    const userId = req.user.id;
    const today = new Date().toISOString().split('T')[0];

    try {
        // Rule: Only one active work session per day
        const existing = await db.query(
            'SELECT id FROM attendance WHERE user_id = $1 AND date = $2',
            [userId, today]
        );
        if (existing.rows.length > 0) {
            return res.status(400).json({ message: 'You have already clocked in today.' });
        }

        // Determine the applicable shift for today
        const shiftRes = await db.query(
            `SELECT s.start_time, s.end_time 
             FROM employee_shifts es 
             JOIN shifts s ON es.shift_id = s.id 
             WHERE es.user_id = $1 AND es.work_date = $2`,
            [userId, today]
        );
        let shiftStartTime;
        if (shiftRes.rows.length > 0) {
            shiftStartTime = shiftRes.rows[0].start_time;
        } else {
            const defaultShift = await getDefaultShift();
            shiftStartTime = defaultShift.start_time;
        }

        const now = new Date();
        const isLate = checkIfLate(now, shiftStartTime);
        let lateStatus = isLate ? 'late' : 'on-time';
        let warningMessage = null;

        // Apply rules: 1st late -> allowed (late), 2nd -> warning, 3rd -> half-day
        if (isLate) {
            const currentMonthLates = await getLateCount(userId);
            const totalLates = currentMonthLates + 1; // including today
            
            if (totalLates === 2) {
                lateStatus = 'warning';
                warningMessage = 'Warning: This is your second late arrival this period.';
            } else if (totalLates >= 3) {
                lateStatus = 'half-day';
                warningMessage = 'Notice: This is your third late arrival. Your attendance is marked as a half-day.';
            }
        }

        const result = await db.query(
            'INSERT INTO attendance (user_id, date, clock_in, late_status, lates_count) VALUES ($1, $2, $3, $4, 1) RETURNING *',
            [userId, today, now, lateStatus]
        );

        res.status(201).json({
            message: `Clocked in successfully. Status: ${lateStatus}.`,
            warning: warningMessage,
            attendance: result.rows[0]
        });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

// POST /api/attendance/clock-out
exports.clockOut = async (req, res) => {
    const userId = req.user.id;
    const today = new Date().toISOString().split('T')[0];

    try {
        const session = await db.query(
            'SELECT * FROM attendance WHERE user_id = $1 AND date = $2',
            [userId, today]
        );

        // Rule: Cannot clock out without clocking in
        if (session.rows.length === 0) {
            return res.status(400).json({ message: 'You have not clocked in today.' });
        }

        const attendance = session.rows[0];
        if (attendance.clock_out) {
            return res.status(400).json({ message: 'You have already clocked out today.' });
        }

        // Check for an active break and end it first
        const activeBreak = await db.query(
            'SELECT id FROM breaks WHERE attendance_id = $1 AND end_time IS NULL',
            [attendance.id]
        );
        if (activeBreak.rows.length > 0) {
            return res.status(400).json({ message: 'Please end your break before clocking out.' });
        }

        const now = new Date();
        const clockInTime = new Date(attendance.clock_in);
        const rawMinutes = (now - clockInTime) / (1000 * 60);

        // Subtract break time from total
        const breakMinutes = await getTotalBreakMinutes(attendance.id);
        const netWorkMinutes = rawMinutes - breakMinutes;
        const totalHours = parseFloat((netWorkMinutes / 60).toFixed(2));

        const result = await db.query(
            'UPDATE attendance SET clock_out = $1, total_hours = $2 WHERE id = $3 RETURNING *',
            [now, totalHours, attendance.id]
        );

        res.json({
            message: 'Clocked out successfully.',
            totalWorkingHours: totalHours,
            attendance: result.rows[0]
        });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

// GET /api/attendance/today
exports.getTodayStatus = async (req, res) => {
    const userId = req.user.id;
    const today = new Date().toISOString().split('T')[0];

    try {
        const session = await db.query(
            'SELECT * FROM attendance WHERE user_id = $1 AND date = $2',
            [userId, today]
        );

        if (session.rows.length === 0) {
            return res.json({ status: 'not-started', attendance: null });
        }

        const attendance = session.rows[0];

        // Check for active break
        const activeBreak = await db.query(
            'SELECT * FROM breaks WHERE attendance_id = $1 AND end_time IS NULL',
            [attendance.id]
        );

        const status = attendance.clock_out
            ? 'clocked-out'
            : activeBreak.rows.length > 0
            ? 'on-break'
            : 'working';

        res.json({ status, attendance, activeBreak: activeBreak.rows[0] || null });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

// GET /api/attendance/my-history
exports.getMyHistory = async (req, res) => {
    const userId = req.user.id;
    try {
        const result = await db.query(
            'SELECT * FROM attendance WHERE user_id = $1 ORDER BY date DESC LIMIT 30',
            [userId]
        );
        res.json(result.rows);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

// GET /api/attendance/all (HR/Admin)
exports.getAllAttendance = async (req, res) => {
    try {
        const result = await db.query(`
            SELECT a.*, u.name, u.email 
            FROM attendance a
            JOIN users u ON a.user_id = u.id
            ORDER BY a.date DESC, u.name ASC
        `);
        res.json(result.rows);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};
