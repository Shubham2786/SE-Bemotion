const db = require('../config/db');

// GET /api/dashboard/hr  — Aggregated stats for HR/Admin
exports.getHRDashboard = async (req, res) => {
    try {
        const today = new Date().toISOString().split('T')[0];

        const [empCount, presentToday, pendingLeave, pendingTasks] = await Promise.all([
            db.query("SELECT COUNT(*) FROM users WHERE role = 'Employee'"),
            db.query("SELECT COUNT(*) FROM attendance WHERE date = $1", [today]),
            db.query("SELECT COUNT(*) FROM leave_requests WHERE status = 'pending'"),
            db.query("SELECT COUNT(*) FROM tasks WHERE status = 'pending'"),
        ]);

        // Recent attendance log (last 10)
        const recentAttendance = await db.query(`
            SELECT a.date, a.clock_in, a.clock_out, a.late_status, a.total_hours, u.name
            FROM attendance a
            JOIN users u ON a.user_id = u.id
            ORDER BY a.date DESC, a.clock_in DESC
            LIMIT 10
        `);

        res.json({
            stats: {
                totalEmployees: parseInt(empCount.rows[0].count),
                presentToday: parseInt(presentToday.rows[0].count),
                pendingLeaveRequests: parseInt(pendingLeave.rows[0].count),
                pendingTasks: parseInt(pendingTasks.rows[0].count),
            },
            recentAttendance: recentAttendance.rows,
        });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

// GET /api/dashboard/employee  — Personal summary for logged-in employee
exports.getEmployeeDashboard = async (req, res) => {
    const userId = req.user.id;
    const today = new Date().toISOString().split('T')[0];

    try {
        const [todayAtt, myTasks, myLeave, myShift] = await Promise.all([
            db.query('SELECT * FROM attendance WHERE user_id = $1 AND date = $2', [userId, today]),
            db.query("SELECT * FROM tasks WHERE assigned_to = $1 ORDER BY deadline ASC NULLS LAST LIMIT 5", [userId]),
            db.query("SELECT * FROM leave_requests WHERE user_id = $1 ORDER BY created_at DESC LIMIT 3", [userId]),
            db.query(`
                SELECT es.work_date, s.name AS shift_name, s.start_time, s.end_time
                FROM employee_shifts es JOIN shifts s ON es.shift_id = s.id
                WHERE es.user_id = $1 AND es.work_date >= $2
                ORDER BY es.work_date ASC LIMIT 3
            `, [userId, today]),
        ]);

        const pendingTasks = myTasks.rows.filter(t => t.status === 'pending').length;
        const completedTasks = myTasks.rows.filter(t => t.status === 'completed').length;

        res.json({
            todayAttendance: todayAtt.rows[0] || null,
            recentTasks: myTasks.rows,
            taskStats: { pending: pendingTasks, completed: completedTasks },
            recentLeave: myLeave.rows,
            upcomingShifts: myShift.rows,
        });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};
