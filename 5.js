const express = require("express");
const { body, result } = require("express-validator"); //importing the package into two funcitons
 
const app = express();
app.use(express.json());      //parsing input json bodies to be able to fetch later
 
app.post("/user/register", [
  body("name").notEmpty().withMessage("Name is required"),
  body("email").isEmail().withMessage("Invalid email format"),
  body("age").isInt({ min: 18 }).withMessage("Age must be at least 18")
], (req, res) => {
  const errors = result(req); //stores the results
 
  if (!errors.isEmpty()) {      //if errors present
    return res.status(400).json({ errors: errors.array() });
  }
 
  res.send("Validation Successful");
});

app.listen(3000, () => {
  console.log("Server running at http://localhost:3000");
});