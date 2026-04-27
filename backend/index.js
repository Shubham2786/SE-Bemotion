const express = require('express');
const cors = require('cors');
const path = require('path');
const dotenv = require('dotenv');

dotenv.config();

const app = express();
const port = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

const authRoutes      = require('./src/routes/authRoutes');
const userRoutes      = require('./src/routes/userRoutes');
const attendanceRoutes= require('./src/routes/attendanceRoutes');
const breakRoutes     = require('./src/routes/breakRoutes');
const taskRoutes      = require('./src/routes/taskRoutes');
const leaveRoutes     = require('./src/routes/leaveRoutes');
const shiftRoutes     = require('./src/routes/shiftRoutes');
const dashboardRoutes = require('./src/routes/dashboardRoutes');
const settingsRoutes  = require('./src/routes/settingsRoutes');
const profileRoutes   = require('./src/routes/profileRoutes');

app.use('/api/auth',       authRoutes);
app.use('/api/users',      userRoutes);
app.use('/api/attendance', attendanceRoutes);
app.use('/api/breaks',     breakRoutes);
app.use('/api/tasks',      taskRoutes);
app.use('/api/leave',      leaveRoutes);
app.use('/api/shifts',     shiftRoutes);
app.use('/api/dashboard',  dashboardRoutes);
app.use('/api/settings',   settingsRoutes);
app.use('/api/profile',    profileRoutes);

app.get('/', (req, res) => {
    res.send('BeMotion Media EMS API is running');
});

app.listen(port, () => {
    console.log(`Server is running on port: ${port}`);
});
