const db = require('../config/db');

// POST /api/shifts  — HR creates a shift definition
exports.createShift = async (req, res) => {
    const { name, start_time, end_time, user_ids, work_date } = req.body;
    if (!name || !start_time || !end_time)
        return res.status(400).json({ message: 'name, start_time, and end_time are required.' });
    try {
        const result = await db.query(
            'INSERT INTO shifts (name, start_time, end_time) VALUES ($1, $2, $3) RETURNING *',
            [name, start_time, end_time]
        );
        const shiftId = result.rows[0].id;
        
        // Handle bulk assignment if user_ids and work_date are provided
        if (user_ids && Array.isArray(user_ids) && user_ids.length > 0 && work_date) {
            for (const uid of user_ids) {
                await db.query(
                    `INSERT INTO employee_shifts (user_id, shift_id, work_date)
                     VALUES ($1, $2, $3)
                     ON CONFLICT (user_id, work_date) DO UPDATE SET shift_id = EXCLUDED.shift_id`,
                    [uid, shiftId, work_date]
                );
            }
        }
        res.status(201).json({ message: 'Shift created.', shift: result.rows[0] });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

// PUT /api/shifts/:id - HR updates a shift definition and assignments
exports.updateShift = async (req, res) => {
    const { id } = req.params;
    const { name, start_time, end_time, user_ids, work_date } = req.body;
    
    if (!name || !start_time || !end_time) {
        return res.status(400).json({ message: 'name, start_time, and end_time are required.' });
    }

    try {
        const result = await db.query(
            'UPDATE shifts SET name = $1, start_time = $2, end_time = $3 WHERE id = $4 RETURNING *',
            [name, start_time, end_time, id]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({ message: 'Shift not found' });
        }

        // If a work_date and user_ids passed, we handle adding/removing employees for THAT specific work_date
        if (work_date && user_ids && Array.isArray(user_ids)) {
            // Remove existing assignments for this shift on this date not in the new list
            await db.query(
                `DELETE FROM employee_shifts 
                 WHERE shift_id = $1 AND work_date = $2 AND NOT (user_id = ANY($3::int[]))`,
                [id, work_date, user_ids]
            );

            // Insert/Update current list
            for (const uid of user_ids) {
                await db.query(
                    `INSERT INTO employee_shifts (user_id, shift_id, work_date)
                     VALUES ($1, $2, $3)
                     ON CONFLICT (user_id, work_date) DO UPDATE SET shift_id = EXCLUDED.shift_id`,
                    [uid, id, work_date]
                );
            }
        }

        res.json({ message: 'Shift updated successfully.', shift: result.rows[0] });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

// GET /api/shifts  — List all shift definitions
exports.getAllShifts = async (req, res) => {
    try {
        const result = await db.query('SELECT * FROM shifts ORDER BY start_time ASC');
        res.json(result.rows);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

// DELETE /api/shifts/:id  — HR deletes a shift definition
exports.deleteShift = async (req, res) => {
    const { id } = req.params;
    try {
        await db.query('DELETE FROM shifts WHERE id = $1', [id]);
        res.json({ message: 'Shift deleted.' });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

// POST /api/shifts/assign  — HR assigns a shift to one or multiple employees
exports.assignShift = async (req, res) => {
    const { user_ids, shift_id, work_date } = req.body; // user_ids should be an array
    if (!user_ids || !Array.isArray(user_ids) || !shift_id || !work_date)
        return res.status(400).json({ message: 'user_ids (array), shift_id, and work_date are required.' });
    try {
        for (const uid of user_ids) {
            await db.query(
                `INSERT INTO employee_shifts (user_id, shift_id, work_date)
                 VALUES ($1, $2, $3)
                 ON CONFLICT (user_id, work_date) DO UPDATE SET shift_id = EXCLUDED.shift_id`,
                [uid, shift_id, work_date]
            );
        }
        res.status(201).json({ message: 'Shifts assigned successfully.' });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

// GET /api/shifts/my  — Employee sees their upcoming assigned shifts
exports.getMyShifts = async (req, res) => {
    const userId = req.user.id;
    try {
        const result = await db.query(`
            SELECT es.*, s.name AS shift_name, s.start_time, s.end_time
            FROM employee_shifts es
            JOIN shifts s ON es.shift_id = s.id
            WHERE es.user_id = $1
            ORDER BY es.work_date DESC
        `, [userId]);
        res.json(result.rows);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

// GET /api/shifts/all-assignments  — HR sees all assignments
exports.getAllAssignments = async (req, res) => {
    try {
        const result = await db.query(`
            SELECT es.*, s.name AS shift_name, s.start_time, s.end_time, u.name AS employee_name
            FROM employee_shifts es
            JOIN shifts s ON es.shift_id = s.id
            JOIN users u  ON es.user_id = u.id
            ORDER BY es.work_date DESC
        `);
        res.json(result.rows);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

// POST /api/shifts/swap-request  — Employee requests swap with another
exports.requestSwap = async (req, res) => {
    const { target_user_id, requesting_shift_id, target_shift_id } = req.body;
    const requestingUserId = req.user.id;
    try {
        // Verify the shift being offered belongs to requester
        const myShift = await db.query(
            'SELECT id FROM employee_shifts WHERE id = $1 AND user_id = $2',
            [requesting_shift_id, requestingUserId]
        );
        if (myShift.rows.length === 0)
            return res.status(403).json({ message: 'You do not own the shift you are offering.' });

        const result = await db.query(
            `INSERT INTO shift_swaps (requesting_user_id, target_user_id, requesting_shift_id, target_shift_id)
             VALUES ($1, $2, $3, $4) RETURNING *`,
            [requestingUserId, target_user_id, requesting_shift_id, target_shift_id]
        );
        res.status(201).json({ message: 'Swap request submitted.', swap: result.rows[0] });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

// GET /api/shifts/swaps  — HR sees all swap requests
exports.getAllSwaps = async (req, res) => {
    try {
        const result = await db.query(`
            SELECT ss.*,
                   ru.name AS requesting_user_name,
                   tu.name AS target_user_name,
                   rs.work_date AS requesting_shift_date,
                   ts.work_date AS target_shift_date
            FROM shift_swaps ss
            JOIN users ru ON ss.requesting_user_id = ru.id
            JOIN users tu ON ss.target_user_id = tu.id
            JOIN employee_shifts rs ON ss.requesting_shift_id = rs.id
            JOIN employee_shifts ts ON ss.target_shift_id = ts.id
            ORDER BY ss.created_at DESC
        `);
        res.json(result.rows);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

// PATCH /api/shifts/swaps/:id/status  — HR approves or rejects swap
exports.updateSwapStatus = async (req, res) => {
    const { id } = req.params;
    const { status } = req.body;
    if (!['approved', 'rejected'].includes(status))
        return res.status(400).json({ message: "Status must be 'approved' or 'rejected'." });
    try {
        const swapRes = await db.query('SELECT * FROM shift_swaps WHERE id = $1', [id]);
        if (swapRes.rows.length === 0) return res.status(404).json({ message: 'Swap request not found.' });
        const swap = swapRes.rows[0];

        await db.query("UPDATE shift_swaps SET status = $1 WHERE id = $2", [status, id]);

        // If approved, actually swap the shift_ids in employee_shifts
        if (status === 'approved') {
            const reqShift = await db.query('SELECT shift_id FROM employee_shifts WHERE id = $1', [swap.requesting_shift_id]);
            const tgtShift = await db.query('SELECT shift_id FROM employee_shifts WHERE id = $1', [swap.target_shift_id]);

            await db.query('UPDATE employee_shifts SET shift_id = $1 WHERE id = $2', [tgtShift.rows[0].shift_id, swap.requesting_shift_id]);
            await db.query('UPDATE employee_shifts SET shift_id = $1 WHERE id = $2', [reqShift.rows[0].shift_id, swap.target_shift_id]);
        }

        res.json({ message: `Swap request ${status}.` });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};
