const mongoose = require("mongoose");

const UserSchema = new mongoose.Schema({

  name: String,

  email: String,

  password: String,

  role: {
    type: String,
    enum: ["Admin", "Supplier"]
  },

  companyName: String,

  walletAddress: String,

  supplierContract: String,

  verifiedSupplier: {
    type: Boolean,
    default: false
  },
  isActive: {
    type: Boolean,
    default: true
  },

  // True once the backend has successfully granted this wallet on-chain
  // admin status via the SupplierRegistry contract (Admin accounts only).
  onChainAdminSynced: {
    type: Boolean,
    default: false
  }

});

module.exports = mongoose.model(
  "User",
  UserSchema
);