require("dotenv").config();

const connectDB = require("./config/db");
const express = require("express");
const cors = require("cors");
const employeeRoutes = require("./routes/employeeRoutes");
const courseRoutes = require("./routes/courseRoutes");
const certificationRoutes = require("./routes/certificationRoutes");
const timesheetRoutes = require("./routes/timesheetRoutes");
const leaveRoutes = require("./routes/leaveRoutes");
const leaveBalanceRoutes = require("./routes/leaveBalanceRoutes");

connectDB();

const app = express();

app.use(
  cors({
    origin: true,
    credentials: true,
  }),
);

app.use(express.json());

app.use("/employees", employeeRoutes);
app.use("/courses", courseRoutes);
app.use("/certifications", certificationRoutes);
app.use("/timesheets", timesheetRoutes);
app.use("/leaveRequests", leaveRoutes);
app.use("/leaveBalances", leaveBalanceRoutes);

app.get("/", (req, res) => {
  res.json({ message: "API is running" });
});

const PORT = process.env.PORT || 3001;

app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});
