const express = require("express");
const cors = require("cors");
const connectDB = require("./config/db");
require("dotenv").config();

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Connect to database
connectDB();

// Routes
app.use("/api/auth", require("./routes/authRoutes"));
app.use("/api/users", require("./routes/userRoutes"));
app.use("/api/groups", require("./routes/groupRoutes"));
app.use("/api/expenses", require("./routes/expenseRoutes"));
app.use("/api/balance", require("./routes/balanceRoutes"));
app.use("/api/settle", require("./routes/settlementRoutes"));
app.use("/api/comments", require("./routes/commentRoutes"));
app.use("/api/activities", require("./routes/activityRoutes"));
app.use("/api/payment", require("./routes/paymentRoutes"));
app.use("/api/search", require("./routes/searchRoutes"));

// Health check
app.get("/", (req, res) => {
  res.json({ message: "Splitwise Clone API" });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
