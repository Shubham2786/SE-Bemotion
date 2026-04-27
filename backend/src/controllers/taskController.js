const db = require('../config/db');

// POST /api/tasks  — HR assigns a new task
exports.createTask = async (req, res) => {
    const { title, description, deadline, assigned_to } = req.body;
    const assignedBy = req.user.id;

    if (!title || !assigned_to) {
        return res.status(400).json({ message: 'Title and assigned_to are required.' });
    }

    try {
        // Verify employee exists and has a valid role
        const empCheck = await db.query('SELECT id FROM users WHERE id = $1 AND role = $2', [assigned_to, 'Employee']);
        if (empCheck.rows.length === 0)
            return res.status(404).json({ message: 'Employee not found.' });

        const result = await db.query(
            `INSERT INTO tasks (title, description, deadline, assigned_to, assigned_by)
             VALUES ($1, $2, $3, $4, $5) RETURNING *`,
            [title, description, deadline, assigned_to, assignedBy]
        );
        res.status(201).json({ message: 'Task created successfully.', task: result.rows[0] });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

// GET /api/tasks  — HR/Admin sees all tasks
exports.getAllTasks = async (req, res) => {
    try {
        const result = await db.query(`
            SELECT t.*, 
                   e.name AS assigned_to_name,
                   hr.name AS assigned_by_name
            FROM tasks t
            LEFT JOIN users e  ON t.assigned_to = e.id
            LEFT JOIN users hr ON t.assigned_by = hr.id
            ORDER BY t.created_at DESC
        `);
        res.json(result.rows);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

// GET /api/tasks/my  — Employee sees their own tasks
exports.getMyTasks = async (req, res) => {
    const userId = req.user.id;
    try {
        const result = await db.query(`
            SELECT t.*, hr.name AS assigned_by_name
            FROM tasks t
            LEFT JOIN users hr ON t.assigned_by = hr.id
            WHERE t.assigned_to = $1
            ORDER BY t.deadline ASC NULLS LAST, t.created_at DESC
        `, [userId]);
        res.json(result.rows);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

// POST /api/tasks/:id/submit  — Employee submits their task
exports.submitTask = async (req, res) => {
    const { id } = req.params;
    const userId = req.user.id;

    try {
        // Rule: Only the assigned employee can submit
        const task = await db.query('SELECT * FROM tasks WHERE id = $1', [id]);
        if (task.rows.length === 0) return res.status(404).json({ message: 'Task not found.' });
        if (task.rows[0].assigned_to !== userId)
            return res.status(403).json({ message: 'You are not authorized to submit this task.' });
        if (task.rows[0].status === 'completed')
            return res.status(400).json({ message: 'Task is already completed.' });

        const result = await db.query(
            "UPDATE tasks SET status = 'completed', submitted_at = NOW() WHERE id = $1 RETURNING *",
            [id]
        );
        res.json({ message: 'Task submitted successfully!', task: result.rows[0] });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

// DELETE /api/tasks/:id  — HR deletes a task
exports.deleteTask = async (req, res) => {
    const { id } = req.params;
    try {
        await db.query('DELETE FROM tasks WHERE id = $1', [id]);
        res.json({ message: 'Task deleted.' });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};
