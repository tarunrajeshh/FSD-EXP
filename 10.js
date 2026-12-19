
const express = require("express");
const mongoose = require("mongoose");
const session = require("express-session");
const bcrypt = require("bcryptjs");

const app = express();

// Middleware Configuration
app.use(express.json());

app.use(session({
    secret: "key",
    resave: false,
    saveUninitialized: false
}));

// User Schema
const User = mongoose.model("User", new mongoose.Schema({
    username: String,
    passwordHash: String,
    role: String
}));

// Database Connection
mongoose.connect("mongodb://127.0.0.1:27017/roleDB")
.then(async () => {
    console.log("MongoDB Connected");

    // Create Default Users
    const users = [
        ["admin", "admin123", "admin"],
        ["rahul", "rahul123", "user"]
    ];

    for (const i in users) {
        const u = users[i];

        if (!await User.findOne({ username: u[0] })) {
            await User.create({
                username: u[0],
                passwordHash: await bcrypt.hash(u[1], 10),
                role: u[2]
            });
        }
    }

    // Login Route (Authentication)
    app.post("/login", async (req, res) => {
        const u = await User.findOne({
            username: req.body.username
        });

        if (!u || !await bcrypt.compare(req.body.password, u.passwordHash))
            return res.send("Invalid Login");

        req.session.user = { role: u.role };
        res.send("Login Successful");
    });

    // Admin Route (Authorization)
    app.get("/admin", (req, res) => {
        if (req.session.user?.role === "admin")
            res.send("Welcome Admin!");
        else
            res.send("Access Denied");
    });

    // User Route
    app.get("/user", (req, res) => {
        if (req.session.user)
            res.send("Welcome User!");
        else
            res.send("Please Login");
    });

    // Logout Route (Session Destruction)
    app.post("/logout", (req, res) => {
        req.session.destroy(() => {
            res.send("Logout Successful");
        });
    });

    // Start Server
    app.listen(3000, () => {
        console.log("Server running at http://localhost:3000");
    });
});