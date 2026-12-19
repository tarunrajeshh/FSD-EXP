const express = require("express");
const mongoose = require("mongoose");
 
const app = express();
app.use(express.json());
 
mongoose.connect("mongodb://127.0.0.1:27017/studentDB")
  .then(() => console.log("Connected to MongoDB"))
  .catch(err => console.log("MongoDB error:", err.message));
 
const Student = mongoose.model("Student", new mongoose.Schema({
  name: { type: String, required: true },
  usn: { type: String, required: true, unique: true },
  branch: { type: String, required: true },
  semester: { type: Number, required: true }
}));
 
// Create a record first, so you have something to update/delete
app.post("/students", async (req, res) => {
  try {
    const student = await Student.create(req.body);
    res.status(201).json({ message: "Student created successfully", student });
  } catch (err) {
    res.status(500).json({ message: "Error creating student", error: err.message });
  }
});
 
// Read all records to verify changes
app.get("/students", async (req, res) => {
  const students = await Student.find();
  res.json({ message: "Students retrieved successfully", students });
});
 
// PUT: update student using USN in the URL
app.put("/students/:usn", async (req, res) => {
  try {
    const student = await Student.findOneAndUpdate(
      { usn: req.params.usn },
      req.body,
      { new: true, runValidators: true }
    );
 
    if (!student) return res.status(404).json({ message: "Student not found" });
 
    res.json({ message: "Student updated successfully", student });
  } catch (err) {
    res.status(500).json({ message: "Error updating student", error: err.message });
  }
});
 
// DELETE: delete student using USN in the URL
app.delete("/students/:usn", async (req, res) => {
  try {
    const student = await Student.findOneAndDelete({ usn: req.params.usn });
 
    if (!student) return res.status(404).json({ message: "Student not found" });
 
    res.json({ message: "Student deleted successfully", student });
  } catch (err) {
    res.status(500).json({ message: "Error deleting student", error: err.message });
  }
});
 
app.listen(3000, () => console.log("Server running at http://localhost:3000"));
