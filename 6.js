const express = require("express");
const mongoose = require("mongoose");
 
const app = express();
app.use(express.json());     //parse json files
 
// Connect to MongoDB
mongoose.connect("mongodb://127.0.0.1:27017/studentDB")
  .then(() => console.log("Connected to MongoDB"))
  .catch(err => console.log("MongoDB error:", err.message));
 
// Student collection structure
const Student = mongoose.model("Student", new mongoose.Schema({
  name: { type: String, required: true },
  usn: { type: String, required: true, unique: true },
  branch: { type: String, required: true },
  semester: { type: Number, required: true }
}));
 
// POST: insert a student
app.post("/students", async (req, res) => {
  try {
    const student = await Student.create(req.body);
    res.status(201).json({ message: "Student created successfully",student });
  } catch (err) {
    res.status(500).json({ message: "Error creating student", error: err.message });
  }
});
 
// GET: display all students
app.get("/students", async (req, res) => {
  try {
    const students = await Student.find();
    res.status(200).json({ message: "Students retrieved successfully",students});
  } catch (err) {
    res.status(500).json({ message: "Error retrieving students", error: err.message });
  }
});
 
app.listen(3000, () => console.log("Server running at http://localhost:3000"));