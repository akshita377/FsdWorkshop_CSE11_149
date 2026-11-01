
// Task 1: Import required modules
const express = require("express");
const cors = require("cors");

// Task 2: Create Express application
const app = express();

// Task 3: Middleware
app.use(cors());
app.use(express.json());

// Task 4: Import student routes
const studentRoutes = require("./routes/studentRoutes");

// Task 5: Connect routes
app.use("/api/students", studentRoutes);

// Task 6: Start server
const PORT = 5000;

app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});
