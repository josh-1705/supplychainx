const mongoose = require("mongoose");

const ShipmentSchema = new mongoose.Schema({

  shipmentId: {
    type: String,
    required: true
  },

  product: {
    type: String,
    required: true
  },

  supplierId: {
    type: String
  },

  supplierName: {
    type: String
  },

  companyName: {
    type: String
  },

  status: {
    type: String,
    default: "Pending"
  },

  location: {
    type: String,
    required: true
  },

  walletAddress: {
    type: String,
    required: true
  },

  createdAt: {
    type: Date,
    default: Date.now
  },
  txHash: {
  type: String,
  default: null
} 

});

module.exports = mongoose.model(
  "Shipment",
  ShipmentSchema
);