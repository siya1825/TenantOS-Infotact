
const express = require("express");
require("dotenv").config();

const app = express();

app.use(express.json());

// Home route
app.get("/", (req, res) => {
    res.send("Welcome to TenantOS Backend!");
});

// Start server
const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
    console.log(`TenantOS server running on port ${PORT}`);
});
