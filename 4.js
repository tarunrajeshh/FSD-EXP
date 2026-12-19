const express = require("express");
const app = express();

// Middleware: Logger
const logger = (req, res, next) => {
    console.log(req.method);
    console.log(req.url);
    next();
};

// Apply logger to student-related routes
app.use("/college/students", logger);

// Student route
app.get("/college/students", (req, res) => {
    res.send("Student Home Page");
});

// Student profile routes
app.get("/college/students/profile/view", (req, res) => {
    res.send("Student Profile View Page");
});

app.get("/college/students/profile/:id", (req, res) => {
    res.send("Student Profile ID: " + req.params.id);
});

// Marks routes
app.get("/college/marks/view", (req, res) => {
    res.send("Student Marks View Page");
});

app.get("/college/marks/:id", (req, res) => {
    res.send("Marks of Student ID: " + req.params.id);
});

// Start server
app.listen(3000, () => {
    console.log("Server running at http://localhost:3000");
});
