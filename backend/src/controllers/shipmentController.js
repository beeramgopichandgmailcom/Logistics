const shipmentService = require("../services/shipmentService");

// Create Guest Shipment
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
        shipment,
      },
    });
  } catch (error) {
    return handleShipmentError(error, res);
  }
};

// Create Shipment for Logged-in User
const createUserShipment = async (req, res) => {
  try {
    const shipment = await shipmentService.createShipment(req.body, req.userId);

    return res.status(201).json({
      success: true,
      message: "Shipment created successfully",
      data: {
        shipmentId: shipment.shipmentId,
        status: shipment.status,
        createdAt: shipment.createdAt,
        shipment,
      },
    });
  } catch (error) {
    return handleShipmentError(error, res);
  }
};

// Get Logged-in User's Shipments
const getUserShipments = async (req, res) => {
  try {
    const shipments = await shipmentService.getUserShipments(req.userId);

    return res.status(200).json({
      success: true,
      message: "Shipments retrieved successfully",
      data: shipments,
    });
  } catch (error) {
    console.error("Get User Shipments Error:", error);
    return handleShipmentError(error, res);
  }
};

// Track Shipment using Shipment ID (Public)
const getShipmentTracking = async (req, res) => {
  try {
    const { shipmentId } = req.params;

    if (!shipmentId || !shipmentId.trim()) {
      return res.status(400).json({
        success: false,
        message: "Please provide a valid Shipment ID",
      });
    }

    const tracking = await shipmentService.getShipmentTracking(
      shipmentId.trim().toUpperCase(),
    );

    return res.status(200).json({
      success: true,
      message: "Shipment tracking details retrieved successfully",
      data: tracking,
    });
  } catch (error) {
    return handleShipmentError(error, res);
  }
};
// Update Logged-in User's Shipment
const updateUserShipment = async (req, res) => {
  try {
    const { shipmentId } = req.params;

    const shipment = await shipmentService.updateUserShipment(
      shipmentId,
      req.body,
      req.userId,
    );

    return res.status(200).json({
      success: true,
      message: "Shipment updated successfully",
      data: {
        shipmentId: shipment.shipmentId,
        status: shipment.status,
        updatedAt: shipment.updatedAt,
        shipment,
      },
    });
  } catch (error) {
    return handleShipmentError(error, res);
  }
};

// Cancel Logged-in User's Shipment
const cancelUserShipment = async (req, res) => {
  try {
    const { shipmentId } = req.params;
    const { reason = "" } = req.body;

    if (typeof reason !== "string" || reason.length > 300) {
      return res.status(400).json({
        success: false,
        message:
          "Cancellation reason must be a string of at most 300 characters",
      });
    }

    const shipment = await shipmentService.cancelUserShipment(
      shipmentId,
      req.userId,
      reason.trim(),
    );

    return res.status(200).json({
      success: true,
      message: "Shipment cancelled successfully",
      data: {
        shipmentId: shipment.shipmentId,
        status: shipment.status,
        cancelledAt: shipment.cancelledAt,
        shipment,
      },
    });
  } catch (error) {
    return handleShipmentError(error, res);
  }
};

// Common error handler
const handleShipmentError = (error, res) => {
  console.error("Shipment Error:", error);

  if (error.name === "ValidationError") {
    return res.status(400).json({
      success: false,
      message: "Shipment validation failed",
      errors: Object.values(error.errors).map((item) => item.message),
    });
  }

  if (error.code === 11000) {
    return res.status(409).json({
      success: false,
      message: "Shipment ID already exists. Please try again.",
    });
  }

  if (error.statusCode) {
    return res.status(error.statusCode).json({
      success: false,
      message: error.message,
    });
  }

  return res.status(500).json({
    success: false,
    message: "Unable to process shipment request",
  });
};

module.exports = {
  createShipment,
  createUserShipment,
  getUserShipments,
  updateUserShipment,
  cancelUserShipment,
  getShipmentTracking,
};
