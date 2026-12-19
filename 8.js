const express = require("express");
const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
 
const app = express();
app.use(express.json());
 
mongoose.connect("mongodb://127.0.0.1:27017/authDB")
  .then(() => console.log("Connected to MongoDB"))
  .catch(err => console.log("MongoDB error:", err.message));
 
const User = mongoose.model("User", new mongoose.Schema({
  username: { type: String, required: true, unique: true },
  passwordHash: { type: String, required: true }
}));
 
// Register a new user
app.post("/auth/register", async (req, res) => {
  try {
    const { username, password } = req.body;
 
    const existingUser = await User.findOne({ username });
    if (existingUser) {
      return res.status(409).json({ message: "Username already exists" });
    }
 
    const passwordHash = await bcrypt.hash(password, 10);
    await User.create({ username, passwordHash });
 
    res.status(201).json({ message: "User registered successfully" });
  } catch (err) {
    res.status(500).json({ message: "Registration failed", error: err.message });
  }
});
 
// Login an existing user
app.post("/auth/login", async (req, res) => {
  try {
    const { username, password } = req.body;
    const user = await User.findOne({ username });
 
    if (!user || !(await bcrypt.compare(password, user.passwordHash))) {
      return res.status(401).json({ message: "Invalid username or password" });
    }
 
    res.status(200).json({ message: "Login successful" });
  } catch (err) {
    res.status(500).json({ message: "Login failed", error: err.message });
  }
});
 
app.listen(3000, () => console.log("Server running at http://localhost:3000"));
