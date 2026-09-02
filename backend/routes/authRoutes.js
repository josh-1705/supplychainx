const express = require("express");
const router = express.Router();

const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

const User = require("../models/User");
const { grantOnChainAdmin } = require("../services/registryService");

/*
  REGISTER
*/
router.post("/register", async (req, res) => {
  try {
    const {
      name,
      email,
      password,
      role,
      companyName,
      walletAddress,
    } = req.body;

    const ALLOWED_ROLES = ["Admin", "Supplier"];
    if (!ALLOWED_ROLES.includes(role)) {
      return res.status(400).json({
        message: "Role must be Admin or Supplier",
      });
    }

    const existingUser = await User.findOne({ email });

    if (existingUser) {
      return res.status(400).json({
        message: "User already exists",
      });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const supplierContract = "";

    // If this is an Admin registering with a connected wallet, grant that
    // wallet on-chain admin status automatically so they can verify
    // suppliers immediately — no manual setup by anyone, ever.
    let onChainAdminSynced = false;
    if (role === "Admin" && walletAddress) {
      const result = await grantOnChainAdmin(walletAddress);
      onChainAdminSynced = result.success;
    }

    const user = new User({
      name,
      email,
      password: hashedPassword,
      role,
      companyName: companyName || "",
      walletAddress: walletAddress || "",
      supplierContract,
      verifiedSupplier: false,
      onChainAdminSynced,
    });

    await user.save();

    res.status(201).json({
      message: "User Registered Successfully",
      onChainAdminSynced,
    });
  } catch (error) {
    console.error(error);

    res.status(500).json({
      message: "Registration Failed",
    });
  }
});

/*
  LOGIN
*/
router.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ email });

    if (!user) {
      return res.status(400).json({
        message: "Invalid Email",
      });
    }

    const isMatch = await bcrypt.compare(
      password,
      user.password
    );

    if (!isMatch) {
      return res.status(400).json({
        message: "Invalid Password",
      });
    }

    const token = jwt.sign(
      {
        id: user._id,
        role: user.role,
        walletAddress: user.walletAddress,
        companyName: user.companyName
      },
      process.env.JWT_SECRET,
      {
        expiresIn: "7d",
      }
    );

    res.json({
      token,
      role: user.role,
      name: user.name,
      companyName: user.companyName,
      walletAddress: user.walletAddress,
      supplierContract: user.supplierContract,
      verifiedSupplier: user.verifiedSupplier,
    });
  } catch (error) {
    console.error(error);

    res.status(500).json({
      message: "Login Failed",
    });
  }
});

module.exports = router;