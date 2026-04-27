# Employee Management System (EMS) - Bemotion

A full-stack, comprehensive Employee Management System built for Bemotion. This application features a robust backend API and a modern, responsive frontend dashboard designed with an AWS-style UI. It supports role-based access control (Admin, HR, Employee), attendance tracking (check-ins), and detailed user profile management.

##  Key Features

- **Role-Based Access Control (RBAC):** Secure access levels for Admins, HR personnel, and Employees.
- **User Profile Management:** Comprehensive profiles including personal, contact, and professional information with profile picture uploads.
- **Attendance & Check-in System:** Track employee check-ins and check-outs.
- **Modern Dashboard:** AWS-styled, responsive frontend built with React and Vite.
- **Secure Authentication:** JWT-based authentication with bcrypt password hashing.

##  Technology Stack

### Frontend
- **Framework:** React 19 + Vite
- **Routing:** React Router DOM
- **HTTP Client:** Axios
- **Icons:** Lucide React

### Backend
- **Framework:** Node.js with Express.js
- **Database:** PostgreSQL (using `pg`)
- **Authentication:** JSON Web Tokens (JWT) & bcrypt
- **File Uploads:** Multer (for profile photos)

##  Project Structure

```text
EMS_Bemotion/
├── backend/            # Express backend API & server
│   ├── package.json    # Backend dependencies
│   └── index.js        # Main server entry point
├── frontend/           # React frontend application
│   ├── src/            # Frontend source code
│   └── package.json    # Frontend dependencies
├── requirements.txt    # List of all project requirements
└── README.md           # Project documentation
```

##  Getting Started

### Prerequisites
Make sure you have the following installed:
- [Node.js](https://nodejs.org/) (v18 or higher recommended)
- [PostgreSQL](https://www.postgresql.org/) database server

### 1. Database Setup
Create a PostgreSQL database for the EMS. Ensure your database is running and ready to accept connections.

### 2. Backend Setup
1. Navigate to the backend directory:
   ```bash
   cd backend
   ```
2. Install backend dependencies:
   ```bash
   npm install
   ```
3. Create a `.env` file in the `backend` directory with your database and JWT credentials:
   ```env
   PORT=5000
   DB_USER=your_db_user
   DB_PASSWORD=your_db_password
   DB_HOST=localhost
   DB_PORT=5432
   DB_NAME=ems_bemotion
   JWT_SECRET=your_jwt_secret
   ```
4. Start the backend server:
   ```bash
   npm run dev
   ```

### 3. Frontend Setup
1. Open a new terminal and navigate to the frontend directory:
   ```bash
   cd frontend
   ```
2. Install frontend dependencies:
   ```bash
   npm install
   ```
3. Start the Vite development server:
   ```bash
   npm run dev
   ```

The application should now be accessible at `http://localhost:5173` (or the port Vite assigns).
"# EMS_Bemotion" 
