# HRMS — Human Resource Management System

A small full-stack HRMS project made for the FSD workshop. The idea is to keep common employee-related work in one place: employee records, departments, attendance, leave requests and payroll.

The project has a React dashboard on the frontend and a Node.js/Express API connected to MongoDB on the backend.

## What the project includes

- **Login:** user registration and login using JWT tokens.
- **Employee management:** add, view, search, update and remove employee records.
- **Departments:** create departments and view the department list.
- **Attendance:** employee check-in, check-out and attendance history.
- **Leave management:** submit leave requests and allow HR/Admin users to approve or reject them.
- **Payroll:** create and view payroll records for employees.
- **Access control:** Admin, HR and Employee roles have different permissions.

## Technology used

| Part | Technology |
| --- | --- |
| Frontend | React, Vite, CSS |
| Backend | Node.js, Express.js |
| Database | MongoDB with Mongoose |
| Authentication | JWT and bcryptjs |
| Middleware | CORS, Helmet and Morgan |

## Project folders

```text
HRMS PROJECT/
├── server.js              # Main backend entry point
├── package.json            # Backend scripts and dependencies
├── .env.example            # Sample environment settings
├── .gitignore
├── README.md
├── client/                 # React frontend
│   ├── index.html
│   ├── package.json
│   ├── vite.config.js
│   └── src/
│       ├── App.jsx
│       ├── main.jsx
│       └── style.css
└── server/
    └── src/
        ├── routes.js       # API routes
        ├── models.js       # MongoDB models
        ├── middleware.js   # Login and role checks
        └── seed.js         # Sample database records
```

`server.js` is kept in the project folder so it is easy to find when the project is opened on GitHub or in VS Code.

## Before running the project

Install the following:

1. **Node.js** (LTS version recommended)
2. **npm** (installed with Node.js)
3. **MongoDB**, either MongoDB Community Server on your computer or a MongoDB Atlas database

Check Node.js and npm from a terminal:

```bash
node -v
npm -v
```

## Run the project locally

### 1. Open the project

Open the `HRMS PROJECT` folder in VS Code. Open a terminal in this folder — the same folder where `server.js` and `package.json` are located.

### 2. Install backend packages

```bash
npm install
```

### 3. Add your database settings

Make a copy of `.env.example` and name the copy `.env`.

For a MongoDB server running locally, the `.env` file can contain:

```env
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/hrms_db
JWT_SECRET=replace_with_a_long_random_secret
CLIENT_URL=http://localhost:5173
```

If you use MongoDB Atlas, put your Atlas connection string in `MONGO_URI` instead. Keep the `.env` file private; it should not be uploaded to GitHub.

### 4. Add the sample records

Make sure MongoDB is running and the `.env` file is ready. Then run:

```bash
npm run seed
```

The seed script creates a demo administrator, sample departments and sample employee records. If the demo administrator already exists, the script leaves that account in place.

**Demo login**

- Email: `admin@hrms.com`
- Password: `Admin@123`

These credentials are only for local demonstration. Do not use them for a real organisation.

### 5. Start the backend

In the project-root terminal, run:

```bash
npm run dev
```

The API should start at:

```text
http://localhost:5000
```

To check whether the backend is responding, open:

```text
http://localhost:5000/api/health
```

You should receive a small JSON response showing that the HRMS API is running. Keep this terminal open.

### 6. Start the frontend

Open a **second terminal** in VS Code and run:

```bash
cd client
npm install
npm run dev
```

Vite will print a local address, usually:

```text
http://localhost:5173
```

Open that address in your browser and sign in with the demo account above.

## Main API routes

All routes below use `http://localhost:5000/api` as the base URL.

| Method | Route | What it does |
| --- | --- | --- |
| POST | `/auth/register` | Register an employee account |
| POST | `/auth/login` | Sign in |
| GET | `/auth/me` | Get the signed-in user |
| GET | `/dashboard` | Get dashboard counts |
| GET, POST | `/employees` | List or add employees |
| PUT, DELETE | `/employees/:id` | Update or delete an employee |
| GET, POST | `/departments` | List or create departments |
| POST | `/attendance/checkin` | Check in for the day |
| POST | `/attendance/checkout` | Check out for the day |
| GET | `/attendance` | View attendance records |
| GET, POST | `/leaves` | View or submit leave requests |
| PATCH | `/leaves/:id/status` | Approve or reject a leave request |
| GET, POST | `/payroll` | View or create payroll records |

Some routes require a valid login token. Creating and editing records is also restricted by role.

## A few common issues

- **MongoDB connection error:** check that MongoDB is running and that `MONGO_URI` in `.env` is correct.
- **`npm` or `node` is not recognised:** install Node.js, close and reopen VS Code, then try `node -v` and `npm -v` again.
- **Port already in use:** close the other process using port `5000` or `5173`, or change the port in the relevant configuration.
- **Login does not work:** confirm that the seed command completed successfully and use the demo credentials shown above.
- **Frontend cannot reach the API:** make sure the backend terminal is still running.

## Note

This is an educational project built to practise full-stack development. The sample payroll feature is for demonstration and is not intended for real payroll processing. Before using a system like this in an organisation, it would need additional security checks, testing, audit logs and business-rule validation.
