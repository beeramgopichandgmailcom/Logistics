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

// Track a shipment using Shipment ID (Public)
router.get("/track/:shipmentId", shipmentController.getShipmentTracking);
// Update an authenticated user's shipment
router.put("/:shipmentId", protect, shipmentController.updateUserShipment);

// Cancel an authenticated user's shipment
router.patch(
  "/:shipmentId/cancel",
  protect,
  shipmentController.cancelUserShipment,
);

module.exports = router;
