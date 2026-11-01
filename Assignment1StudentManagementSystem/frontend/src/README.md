
# Student Management System

## Project Description

The Student Management System is a full-stack
web application developed using React.js and Node.js.

It allows users to add, view, update, delete and
search student records.

## Technologies Used

- React.js
- Node.js
- Express.js
- HTML
- CSS
- JavaScript
- Fetch API

## Features

1. Add Student
2. Display All Students
3. Update Student
4. Delete Student
5. Search Student by ID or Name
6. Form Validation

## Database

This project uses an in-memory JavaScript array
to store student records.

No external database is used.

## How to Run the Project

### Backend

Open terminal:

cd backend
npm install
node server.js

### Frontend

Open another terminal:

cd frontend
npm install
npm run dev

Open the local URL displayed by Vite.

## API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| GET | /api/students | Display all students |
| GET | /api/students/:id | Find student |
| POST | /api/students | Add student |
| PUT | /api/students/:id | Update student |
| DELETE | /api/students/:id | Delete student |

## Data Storage

Records are stored temporarily in an
in-memory JavaScript array.

Data is lost when the backend server restarts.
