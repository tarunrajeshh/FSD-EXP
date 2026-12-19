const express = require("express");
mongoose = require("mongoose");
session = require("express-session");
const passport = require("passport") , { Strategy } = require("passport-local");
bcrypt = require("bcryptjs");

const User = mongoose.model("User", new mongoose.Schema({
  username: { type: String, required: true, unique: true },
  passwordHash: { type: String, required: true }
}));

// Passport Local Strategy
passport.use(new Strategy(async (username, password, done) => {
  try {
    const u = await User.findOne({ username });
    if (!u) return done(null, false, { message: "User not found" });
    done(null, (await bcrypt.compare(password, u.passwordHash)) ? u : false, { message: "Invalid password" });
  } catch (e) { done(e); }
}));
passport.serializeUser((u, done) => done(null, u.id));
passport.deserializeUser((id, done) => User.findById(id).then(u => done(null, u), done));

const app = express(), r = express.Router();
app.use(express.json(), session({ secret: "mySecretKey123", resave: false, saveUninitialized: false }),
  passport.initialize(), passport.session());

r.post("/register", async (req, res) => {
  try {
    const { username, password } = req.body;
    if (await User.findOne({ username })) return res.status(409).json({ message: "Username already exists" });
    await User.create({ username, passwordHash: await bcrypt.hash(password, 10) });
    res.status(201).json({ message: "User registered successfully" });
  } catch (e) { res.status(500).json({ message: "Registration failed", error: e.message }); }
});

r.post("/login", (req, res, next) => passport.authenticate("local", (err, user, info) => {
  if (err) return next(err);
  if (!user) return res.status(401).json({ message: info.message });
  req.logIn(user, e => e ? next(e) : res.json({ message: "Login successful", username: user.username }));
})(req, res, next));

r.get("/profile", (req, res) => req.isAuthenticated()
  ? res.json({ message: "Welcome to your profile", username: req.user.username })
  : res.status(401).json({ message: "Please login first" }));

r.post("/logout", (req, res, next) => req.logout(e => e ? next(e) : res.json({ message: "Logout successful" })));

app.use("/auth", r);

mongoose.connect("mongodb://127.0.0.1:27017/passportDB")
  .then(() => app.listen(3000, () => console.log("Server running at http://localhost:3000")));