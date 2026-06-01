const express = require("express");
const Food = require("../models/FoodListing");

const router = express.Router();

/* 1️⃣ Create food listing (Donor) */
router.post("/create", async (req, res) => {
  const { donorName, foodName, quantity, location } = req.body;

  const food = new Food({
    donorName,
    foodName,
    quantity,
    location
  });

  await food.save();
  res.json({ message: "Food listing created" });
});

/* 2️⃣ Get all listings (NGO view) */
router.get("/all", async (req, res) => {
  const foods = await Food.find();
  res.json(foods);
});

/* 3️⃣ Update status (NGO accepts / completes) */
router.put("/status/:id", async (req, res) => {
  const { status } = req.body;

  await Food.findByIdAndUpdate(req.params.id, { status });
  res.json({ message: "Status updated" });
});

module.exports = router;

// DELETE food listing
router.delete("/delete/:id", async (req, res) => {
  try {
    await Food.findByIdAndDelete(req.params.id);
    res.json({ message: "Food deleted successfully" });
  } catch (err) {
    res.status(500).json({ message: "Error deleting food" });
  }
});
