const express     = require("express");
const router      = express.Router();
const Transaction = require("../models/Transaction");
const auth        = require("../middleware/auth"); // your existing JWT middleware

/*
================================================
GET /api/transactions
- Admin sees all transactions
- Supplier sees only their own (filtered by supplierId)
================================================
*/
router.get("/", auth, async (req, res) => {
  try {

    let transactions;

    if (req.user.role === "Supplier") {

      // Filter to only this supplier's transactions
      transactions = await Transaction.find({
        supplierId: req.user.companyName, 
      }).sort({ createdAt: -1 });

    } else {

      // Admin sees everything
      transactions = await Transaction.find()
        .sort({ createdAt: -1 });

    }

    res.json(transactions);

  } catch (error) {
    console.log(error);
    res.status(500).json({ message: "Failed to fetch transactions" });
  }
});

/*
================================================
GET /api/transactions/:id
View a single transaction by MongoDB _id
================================================
*/
router.get("/:id", auth, async (req, res) => {
  try {

    const transaction = await Transaction.findById(req.params.id);

    if (!transaction) {
      return res.status(404).json({ message: "Transaction not found" });
    }

    res.json(transaction);

  } catch (error) {
    console.log(error);
    res.status(500).json({ message: "Failed to fetch transaction" });
  }
});

module.exports = router;