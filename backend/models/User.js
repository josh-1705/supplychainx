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
  }


});

module.exports = mongoose.model(
  "User",
  UserSchema
);


