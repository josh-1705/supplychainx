const express = require("express");
const router  = express.Router();

const User = require("../models/User");
const auth = require("../middleware/auth");

/*
  FIX 5: Admin-only guard middleware
  Applied to every route below.
  Returns 403 if a non-Admin somehow calls these routes.
*/
function adminOnly(req, res, next) {
  if (req.user.role !== "Admin") {
    return res.status(403).json({
      message: "Access denied — Admin only"
    });
  }
  next();
}

/*
==================================
GET ALL SUPPLIERS — Admin only
==================================
*/
router.get("/", auth, adminOnly, async (req, res) => {
  try {
    const suppliers = await User.find({ role: "Supplier" });
    res.json(suppliers);
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: "Failed to Fetch Suppliers" });
  }
});

/*
==================================
VERIFY SUPPLIER — Admin only
==================================
*/
router.put("/verify/:id", auth, adminOnly, async (req, res) => {
  try {
    const { contractAddress } = req.body;

    const supplier = await User.findByIdAndUpdate(
      req.params.id,
      {
        verifiedSupplier: true,
        supplierContract: contractAddress
      },
      { new: true }
    );

    if (!supplier) {
      return res.status(404).json({ message: "Supplier Not Found" });
    }

    res.json({
      message: "Supplier Verified Successfully",
      supplier
    });

  } catch (error) {
    console.log(error);
    res.status(500).json({ message: "Verification Failed" });
  }
});

/*
==================================
ACTIVATE / DEACTIVATE — Admin only
Must stay ABOVE /:id
==================================
*/
router.put("/:id/deactivate", auth, adminOnly, async (req, res) => {
  try {
    const { isActive } = req.body;

    const supplier = await User.findByIdAndUpdate(
      req.params.id,
      { isActive },
      { new: true }
    );

    if (!supplier) {
      return res.status(404).json({ message: "Supplier not found" });
    }

    res.json({
      message: `Supplier ${isActive ? "activated" : "deactivated"}`,
      supplier
    });

  } catch (error) {
    console.log(error);
    res.status(500).json({ message: "Status update failed" });
  }
});

/*
==================================
EDIT SUPPLIER — Admin only
Must stay BELOW /:id/deactivate
==================================
*/
router.put("/:id", auth, adminOnly, async (req, res) => {
  try {
    const { name, companyName } = req.body;

    const supplier = await User.findByIdAndUpdate(
      req.params.id,
      { name, companyName },
      { new: true }
    );

    if (!supplier) {
      return res.status(404).json({ message: "Supplier not found" });
    }

    res.json({ message: "Supplier updated", supplier });

  } catch (error) {
    console.log(error);
    res.status(500).json({ message: "Update failed" });
  }
});
router.post("/", auth, adminOnly, async (req, res) => {
  try {
    const { name, email, password, companyName, walletAddress } = req.body;

    const bcrypt = require("bcryptjs");

    const existing = await User.findOne({ email });
    if (existing) {
      return res.status(400).json({ message: "Email already registered" });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const supplier = new User({
      name,
      email,
      password:        hashedPassword,
      role:            "Supplier",
      companyName:     companyName || "",
      walletAddress:   walletAddress || "",
      supplierContract: "",
      verifiedSupplier: false,
      isActive:        true
    });

    await supplier.save();

    res.status(201).json({
      message: "Supplier added successfully",
      supplier
    });

  } catch (error) {
    console.log(error);
    res.status(500).json({ message: "Failed to Add Supplier" });
  }
});

module.exports = router;