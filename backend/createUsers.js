const dns = require("dns");
dns.setServers(["8.8.8.8", "8.8.4.4"]);
require("dotenv").config();
const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const readline = require("readline");
const User = require("./models/User");

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout
});

function ask(question) {
  return new Promise((resolve) => {
    rl.question(question, (answer) => resolve(answer.trim()));
  });
}

async function createAdmin() {
  try {
    if (!process.env.MONGO_URI) {
      throw new Error("MONGO_URI is missing from backend/.env");
    }

    await mongoose.connect(process.env.MONGO_URI);
    console.log("Connected to MongoDB Atlas.");

    const name = await ask("Enter your Admin name: ");
    const username = await ask("Choose your Admin username: ");
    const password = await ask("Choose your Admin password: ");

    if (!name || !username || !password) {
      throw new Error("Name, username and password are required.");
    }

    if (password.length < 8) {
      throw new Error("Use a password with at least 8 characters.");
    }

    const existingUser = await User.findOne({
      $or: [{ username }, { loginId: username }]
    });

    if (existingUser) {
      throw new Error(
        "That username or login ID already exists. Choose another."
      );
    }

    const admin = new User({
      name,
      username,
      loginId: username,
      password,
      role: "Admin",
      isActive: true
    });

    await admin.save();

    console.log("\nAdmin account created successfully!");
    console.log("Username:", username);
    console.log("You can now log in to EduWallet.");
  } catch (error) {
    console.error("\nSetup failed:", error.message);
    process.exitCode = 1;
  } finally {
    rl.close();

    if (mongoose.connection.readyState !== 0) {
      await mongoose.disconnect();
    }
  }
}

createAdmin();
