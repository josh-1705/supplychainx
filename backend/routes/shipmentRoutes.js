const express = require("express");
const router  = express.Router();

const Shipment    = require("../models/Shipment");
const Transaction = require("../models/Transaction");
const User        = require("../models/User");
const auth        = require("../middleware/auth");

/*
  GET ALL SHIPMENTS
*/
router.get("/", auth, async (req, res) => {
  try {

    let shipments;

    if (req.user.role === "Supplier") {
      shipments = await Shipment.find({
        walletAddress: req.user.walletAddress
      }).sort({ createdAt: -1 });
    } else {
      shipments = await Shipment.find()
        .sort({ createdAt: -1 });
    }

    res.json(shipments);

  } catch (error) {
    console.log(error);
    res.status(500).json({ message: "Failed to fetch shipments" });
  }
});

/*
  ADD NEW SHIPMENT / SUPPLY
*/
router.post("/", auth, async (req, res) => {
  try {
    const { shipmentId, product, location, status, walletAddress } = req.body;

    const supplier = await User.findOne({ walletAddress });

    if (!supplier) {
      return res.status(404).json({ message: "Supplier not found" });
    }

    if (!supplier.verifiedSupplier) {
      return res.status(403).json({ message: "Supplier is not verified" });
    }

    const shipment = new Shipment({
      shipmentId,
      product,
      location,
      status,
      walletAddress,
      supplierId:   supplier._id.toString(),
      supplierName: supplier.name,
      companyName:  supplier.companyName
    });

    await shipment.save();

    // Auto-create Transaction record (txHash added in the next step)
    await Transaction.create({
      shipmentId: shipment.shipmentId,
      supplierId: supplier.companyName,
      action:     "Supply Created"
    });

    if (req.io) req.io.emit("shipmentAdded", shipment);

    res.status(201).json({
      message: "Shipment Added Successfully",
      shipment
    });

  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Failed to add shipment" });
  }
});

/*
  UPDATE SHIPMENT STATUS
*/
router.put("/:id", auth, async (req, res) => {
  try {
    const { status } = req.body;

    const updatedShipment = await Shipment.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true }
    );

    if (!updatedShipment) {
      return res.status(404).json({ message: "Shipment not found" });
    }

    if (req.io) req.io.emit("shipmentUpdated", updatedShipment);

    res.json(updatedShipment);

  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Failed to update shipment" });
  }
});

/*
  SAVE txHash — FIX 4
  Updates both the Shipment document AND the matching
  Transaction record so on-chain hash is trackable in
  Transaction History per the flowchart requirement.
*/
router.put("/:id/txhash", auth, async (req, res) => {
  try {
    const { txHash } = req.body;

    // Step 1: Update Shipment with txHash
    const shipment = await Shipment.findByIdAndUpdate(
      req.params.id,
      { txHash },
      { new: true }
    );

    if (!shipment) {
      return res.status(404).json({ message: "Shipment not found" });
    }

    // Step 2: Update the matching Transaction record with same txHash
    // Match by shipmentId string (e.g. "SUP-001") which both records share
    await Transaction.findOneAndUpdate(
      { shipmentId: shipment.shipmentId },
      { txHash },
      { new: true }
    );

    res.json(shipment);

  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Failed to save txHash" });
  }
});

module.exports = router;