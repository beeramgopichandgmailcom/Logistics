
const shipmentService = require("../services/shipmentService");

const createShipment = async (req, res) => {
  try {
    const shipment = await shipmentService.createShipment(req.body);

    return res.status(201).json({
      success: true,
      message: "Shipment created successfully",
      data: {
        shipmentId: shipment.shipmentId,
        status: shipment.status,
        createdAt: shipment.createdAt,
        shipment
      }
    });
  } catch (error) {
    console.error("Create Shipment Error:", error);

    // Mongoose validation errors
    if (error.name === "ValidationError") {
      return res.status(400).json({
        success: false,
        message: "Shipment validation failed",
        errors: Object.values(error.errors).map(
          item => item.message
        )
      });
    }

    // Duplicate Shipment ID
    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "Shipment ID already exists. Please try again."
      });
    }

    return res.status(500).json({
      success: false,
      message: "Unable to create shipment"
    });
  }
};

module.exports = {
  createShipment
};
