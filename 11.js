
const express = require("express");
const session = require("express-session");

const app = express();

// Middleware
app.use(express.json());

app.use(session({
    secret: "mySessionSecret123",
    resave: false,
    saveUninitialized: false,
    cookie: {
        httpOnly: true,
        sameSite: "lax",
        secure: false,
        maxAge: 60 * 1000
    }
}));

// Authentication Middleware
const checkLogin = (req, res, next) => {
    if (req.session.user) {
        next();
    } else {
        res.status(401).json({
            message: "Please login first"
        });
    }
};

// Login Route
app.post("/login", (req, res) => {
    const { username, password } = req.body;

    if (username !== "rohith" || password !== "rohith@123") {
        return res.status(401).json({
            message: "Invalid username or password"
        });
    }

    req.session.regenerate(() => {
        req.session.user = {
            username,
            loggedIn: true
        };

        req.session.visits = 0;

        res.json({
            message: "Login successful",
            username
        });
    });
});

// Profile Route
app.get("/profile", checkLogin, (req, res) => {
    req.session.visits++;

    res.json({
        message: "Welcome to your profile",
        username: req.session.user.username,
        profileVisits: req.session.visits
    });
});

// Logout Route
app.post("/logout", checkLogin, (req, res) => {
    req.session.destroy(() => {
        res.clearCookie("connect.sid");

        res.json({
            message: "Logout successful"
        });
    });
});

// Start Server
app.listen(3000, () => {
    console.log("Server running at http://localhost:3000");
});
