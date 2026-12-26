
const express = require("express");
const router = express.Router();

const shipmentController = require("../controllers/shipmentController");
const { protect } = require("../middleware/authMiddleware");

// Create a new Guest Shipment
router.post("/", shipmentController.createShipment);

// Create a shipment for an authenticated user
router.post("/user", protect, shipmentController.createUserShipment);

// Retrieve outgoing and incoming shipments
router.get("/my-shipments", protect, shipmentController.getUserShipments);

module.exports = router;
