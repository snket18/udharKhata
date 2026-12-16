import "dotenv/config";
import express from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { prisma } from "./lib/prisma";

const app  = express();

app.use(express.json())

app.get("/new" , function (req , res ){
  res.send("created the backend server")
  
})

app.post("/signup", async (req, res) => {
  try {
    const { ownerName, username, shopName, phone, email, password } = req.body;
    const name = ownerName || username;

    if (!name || !phone || !password) {
      res.status(400).json({ error: "ownerName, phone, and password are required" });
      return;
    }

    const existingUser = await prisma.user.findFirst({
      where: email ? { OR: [{ phone }, { email }] } : { phone },
    });

    if (existingUser) {
      res.status(409).json({ error: "User with this phone or email already exists" });
      return;
    }

    const passwordHash = await bcrypt.hash(password, 10);

    const user = await prisma.user.create({
      data: {
        ownerName: name,
        shopName: shopName || null,
        phone,
        email: email || null,
        passwordHash,
      },
      select: {
        id: true,
        ownerName: true,
        shopName: true,
        phone: true,
        email: true,
        createdAt: true,
      },
    });

    const token = jwt.sign(
      { userId: user.id },
      process.env.JWT_SECRET || "dev-secret-change-me",
      { expiresIn: "7d" }
    );

    res.status(201).json({ message: "Signup successful", token, user });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});


app.listen(4000);