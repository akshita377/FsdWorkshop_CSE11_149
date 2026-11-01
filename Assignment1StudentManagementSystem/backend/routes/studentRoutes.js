
// Task 1: Import Express
const express = require("express");
const router = express.Router();

// Task 2: Create an empty student array
let students = [];

// Allowed branches
const branches = ["CSE", "CS", "IT", "ECE"];

// Task 3: Validation function
function validateStudent(student) {

    if (
        !student.id ||
        !Number.isInteger(Number(student.id)) ||
        Number(student.id) <= 0
    ) {
        return "Enter a valid positive Student ID";
    }

    if (!student.name || !student.name.trim()) {
        return "Name is required";
    }

    if (
        !student.email ||
        !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(student.email)
    ) {
        return "Enter a valid email address";
    }

    if (!branches.includes(student.branch)) {
        return "Select a valid branch";
    }

    if (
        !Number.isInteger(Number(student.semester)) ||
        Number(student.semester) < 1 ||
        Number(student.semester) > 8
    ) {
        return "Semester must be between 1 and 8";
    }

    if (!/^\d{10}$/.test(student.mobile || "")) {
        return "Mobile number must contain 10 digits";
    }

    return null;
}

// Task 4: GET - Display all students
router.get("/", (req, res) => {

    res.json(students);

});

// Task 5: GET - Find student by ID
router.get("/:id", (req, res) => {

    const student = students.find(
        s => s.id === Number(req.params.id)
    );

    if (!student) {
        return res.status(404).json({
            message: "Student not found"
        });
    }

    res.json(student);

});

// Task 6: POST - Add a student
router.post("/", (req, res) => {

    const error = validateStudent(req.body);

    if (error) {
        return res.status(400).json({
            message: error
        });
    }

    const id = Number(req.body.id);

    const exists = students.find(s => s.id === id);

    if (exists) {
        return res.status(400).json({
            message: "Student ID already exists"
        });
    }

    const newStudent = {
        id: id,
        name: req.body.name.trim(),
        email: req.body.email.trim(),
        branch: req.body.branch,
        semester: Number(req.body.semester),
        mobile: req.body.mobile
    };

    students.push(newStudent);

    res.status(201).json({
        message: "Student added successfully",
        student: newStudent
    });

});

// Task 7: PUT - Update student
router.put("/:id", (req, res) => {

    const id = Number(req.params.id);

    const index = students.findIndex(
        s => s.id === id
    );

    if (index === -1) {
        return res.status(404).json({
            message: "Student not found"
        });
    }

    const error = validateStudent(req.body);

    if (error) {
        return res.status(400).json({
            message: error
        });
    }

    if (Number(req.body.id) !== id) {
        return res.status(400).json({
            message: "Student ID cannot be changed"
        });
    }

    students[index] = {
        id: id,
        name: req.body.name.trim(),
        email: req.body.email.trim(),
        branch: req.body.branch,
        semester: Number(req.body.semester),
        mobile: req.body.mobile
    };

    res.json({
        message: "Student updated successfully",
        student: students[index]
    });

});

// Task 8: DELETE - Delete student
router.delete("/:id", (req, res) => {

    const id = Number(req.params.id);

    const index = students.findIndex(
        s => s.id === id
    );

    if (index === -1) {
        return res.status(404).json({
            message: "Student not found"
        });
    }

    students.splice(index, 1);

    res.json({
        message: "Student deleted successfully"
    });

});

// Task 9: Export router
module.exports = router;

