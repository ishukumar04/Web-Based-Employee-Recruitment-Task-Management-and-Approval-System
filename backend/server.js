const express = require("express");
const cors = require("cors");
const path = require("path");
const fs = require("fs");
require("dotenv").config();

const app = express();

const connectDB = require("./config/db");
const userRoutes = require("./routes/userRoutes");
const leaveRoutes = require("./routes/leaverequest");
const projectRoutes = require("./routes/RequestProject");
const adminRoutes = require('./routes/adminRoutes');
// Create uploads folder
if (!fs.existsSync("./uploads")) {
    fs.mkdirSync("./uploads");
}

// Middleware
app.use(cors());
app.use(express.json());
app.use('/api/admin', adminRoutes);

// Static files
app.use(
    "/uploads",
    express.static(
        path.join(__dirname, "uploads")
    )
);

// Routes
app.use("/api/users", userRoutes);
app.use("/api/leaves", leaveRoutes);
app.use("/api/projects", projectRoutes);

// Home Route
app.get("/", (req, res) => {
    res.send("Hello World!");
});

// Database Connection
connectDB();

// Server
const PORT =
    process.env.PORT || 5000;

app.listen(PORT, () => {
    console.log(
        `Server running on port ${PORT}`
    );
});