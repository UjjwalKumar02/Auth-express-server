const express = require("express");
const jwt = require("jsonwebtoken");
const bcrypt = require("bcrypt");
const { mongoose } = require("mongoose");
const { z } = require("zod");
const { userModel } = require("./db");
const { authMiddleware } = require("./auth-middleware");

require("dotenv").config();

mongoose.connect(process.env.DATABASE_URL);

const app = express();
app.use(express.json());

// Signup endpoint

app.post("/signup", async (req, res) => {
  const requestModel = z.object({
    email: z.string().min(3).max(50).email(),
    password: z.string().min(3).max(50),
  });

  const result = requestModel.safeParse(req.body);

  if (!result.success) {
    return res.status(400).json({
      message: "Invalid input",
      error: result.error,
    });
  }

  const { email, password } = result.data;

  try {
    const hashPassword = await bcrypt.hash(password, 5);

    await userModel.create({
      email,
      password: hashPassword,
    });

    res.status(200).json({ message: "You are registered" });
  } catch (error) {
    console.log(error);
    res.status(504).json({ message: "error in registering user" });
  }
});

// signin endpoint

app.post("/signin", async (req, res) => {
  const { email, password } = req.body;

  try {
    const user = await userModel.findOne({ email });

    const isPasswordCorrect = await bcrypt.compare(password, user.password);

    if (!isPasswordCorrect) {
      res.status(400).json({ message: "Invalid password" });
    } else {
      const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET);

      res.status(200).json({ token, message: "You are signed in" });
    }
  } catch (error) {
    console.log(error);
    res.status(504).json({ message: "Error occured while signin" });
  }
});

// authenticated endpoint

app.get("/me", authMiddleware, async (req, res) => {
  try {
    const user = await userModel.findOne({ _id: req.id });
    res.status(200).json({ user, message: "You are welcome" });
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: "Error while getting /me route" });
  }
});

app.listen(3000);
console.log("Server is running on 3000");
