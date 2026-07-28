const mongoose = require("mongoose");

const TransactionSchema = new mongoose.Schema({

  shipmentId: String,   // the supply ID string (e.g. "SUP-001")

  supplierId: String,   // supplier name or wallet address

  action: String,       // e.g. "Supply Created"

  // On-chain transaction hash from SupplyContract.recordSupply()
  // Stored after AddSupply calls PUT /shipments/:id/txhash
  txHash: {
    type:    String,
    default: null
  }

}, {
  timestamps: true      // adds createdAt and updatedAt automatically
});

module.exports = mongoose.model("Transaction", TransactionSchema);