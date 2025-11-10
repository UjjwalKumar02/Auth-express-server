const mongoose = require("mongoose");

const Schema = mongoose.Schema;

const user = new Schema({
  email: { type: String, unique: true },
  password: String,
});

const userModel = mongoose.model("users", user);

module.exports = { userModel };
