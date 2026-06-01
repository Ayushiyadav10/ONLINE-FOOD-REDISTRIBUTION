const express = require("express");
const cors = require("cors");
const mongoose = require("mongoose");

const app = express();

app.use(cors());
app.use(express.json());

// Connect to MongoDB
mongoose.connect("mongodb://127.0.0.1:27017/sustainshare")
.then(() => console.log("MongoDB Connected"))
.catch(err => console.log(err));

// Import routes
const authRoutes = require("./routes/auth");
app.use("/auth", authRoutes);

const foodRoutes = require("./routes/food");
app.use("/food", foodRoutes);


// Test route
app.get("/", (req, res) => {
  res.send("Backend is working 🚀");
});

app.listen(5000, () => {
  console.log("Server running on http://localhost:5000");
});
