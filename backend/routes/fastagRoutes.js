const express = require("express");
const router = express.Router();

// Example route for Fastag
router.get("/", (req, res) => {
    res.json({ message: "Fastag route is working!" });
});

module.exports = router;