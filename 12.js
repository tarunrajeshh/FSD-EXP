const express = require("express"), mongoose = require("mongoose"), jwt = require("jsonwebtoken"), bcrypt = require("bcryptjs");

const SECRET = "my_jwt_secret_key_12345";
const User = mongoose.model("User", new mongoose.Schema({
  username: { type: String, required: true, unique: true },
  passwordHash: { type: String, required: true }
}));

const app = express();
app.use(express.json());

// JWT verification middleware
const verifyToken = (req, res, next) => {
  const h = req.headers.authorization;
  if (!h || !h.startsWith("Bearer ")) return res.status(401).json({ message: "Access denied. Token required." });
  try { req.user = jwt.verify(h.split(" ")[1], SECRET); next(); }
  catch { res.status(401).json({ message: "Invalid or expired token" }); }
};

app.post("/auth/register", async (req, res) => {
  try {
    const { username, password } = req.body;
    if (await User.findOne({ username })) return res.status(400).json({ message: "Username already exists" });
    await User.create({ username, passwordHash: await bcrypt.hash(password, 10) });
    res.status(201).json({ message: "User registered successfully" });
  } catch { res.status(500).json({ message: "Registration failed" }); }
});

app.post("/auth/login", async (req, res) => {
  try {
    const { username, password } = req.body;
    const u = await User.findOne({ username });
    if (!u || !(await bcrypt.compare(password, u.passwordHash)))
      return res.status(401).json({ message: "Invalid username or password" });
    res.json({ message: "Login successful", token: jwt.sign({ id: u.id, username }, SECRET, { expiresIn: "1h" }) });
  } catch { res.status(500).json({ message: "Login failed" }); }
});

app.get("/profile", verifyToken, (req, res) =>
  res.json({ message: "Access granted to protected profile", user: req.user }));

mongoose.connect("mongodb://127.0.0.1:27017/jwtDB")
  .then(() => {
    console.log("MongoDB Connected");
    app.listen(3000, () => console.log("Server running at http://localhost:3000"));
  })
  .catch(console.log);