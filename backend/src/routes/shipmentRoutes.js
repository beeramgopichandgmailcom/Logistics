
const express = require("express");
const router = express.Router();

const shipmentController = require("../controllers/shipmentController");

// Create a new shipment
router.post("/", shipmentController.createShipment);

module.exports = router;
