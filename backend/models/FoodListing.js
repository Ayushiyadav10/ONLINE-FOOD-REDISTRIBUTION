const mongoose = require("mongoose");

const foodListingSchema = new mongoose.Schema({
  donorName: String,
  foodName: String,
  quantity: Number,
  location: String,
  status: {
    type: String,
    default: "Pending"
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model("FoodListing", foodListingSchema);
