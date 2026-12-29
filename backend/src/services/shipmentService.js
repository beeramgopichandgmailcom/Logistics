const Shipment = require("../models/Shipment");
const User = require("../models/User");

// Shipment statuses that allow editing or cancellation
const EDITABLE_STATUSES = ["Shipment Created", "Pickup Scheduled"];
const CANCELLABLE_STATUSES = ["Shipment Created", "Pickup Scheduled"];

// Create Shipment
const createShipment = async (shipmentData, userId = null) => {
  let createdBy = "Guest";
  let createdByUser = null;
  let senderEmail = shipmentData.senderEmail;

  if (userId) {
    const user = await User.findById(userId);

    if (!user) {
      const error = new Error("Authenticated user not found");
      error.statusCode = 404;
      throw error;
    }

    createdBy = user.email;
    createdByUser = user._id;
    senderEmail = user.email;
  }

  const shipment = new Shipment({
    createdBy,
    createdByUser,

    sender: {
      name: shipmentData.senderName,
      email: senderEmail,
      phone: shipmentData.senderPhone,
    },

    receiver: {
      name: shipmentData.receiverName,
      email: shipmentData.receiverEmail,
      phone: shipmentData.receiverPhone,
    },

    pickupAddress: {
      address: shipmentData.pickupAddress,
      city: shipmentData.pickupCity,
      state: shipmentData.pickupState,
      pincode: shipmentData.pickupPincode,
      country: shipmentData.pickupCountry,
    },

    deliveryAddress: {
      address: shipmentData.deliveryAddress,
      city: shipmentData.deliveryCity,
      state: shipmentData.deliveryState,
      pincode: shipmentData.deliveryPincode,
      country: shipmentData.deliveryCountry,
    },

    items: shipmentData.items,

    packageWeight: shipmentData.packageWeight,
    packageLength: shipmentData.packageLength,
    packageWidth: shipmentData.packageWidth,
    packageHeight: shipmentData.packageHeight,

    packageDescription: shipmentData.packageDescription,
  });

  return await shipment.save();
};

// Retrieve outgoing and incoming shipments
const getUserShipments = async (userId) => {
  const user = await User.findById(userId);

  if (!user) {
    const error = new Error("Authenticated user not found");
    error.statusCode = 404;
    throw error;
  }

  const email = user.email;

  const [outgoingShipments, incomingShipments] = await Promise.all([
    Shipment.find({
      $or: [
        // Shipments created while authenticated
        { createdBy: email },

        // Shipments created as Guest using the user's email
        {
          createdBy: "Guest",
          "sender.email": email,
        },
      ],
    }).sort({ createdAt: -1 }),

    // Incoming shipments remain unchanged
    Shipment.find({ "receiver.email": email }).sort({ createdAt: -1 }),
  ]);

  return {
    outgoingShipments,
    incomingShipments,
  };
};

// Update an existing shipment
const updateUserShipment = async (shipmentId, shipmentData, userId) => {
  const shipment = await Shipment.findOne({
    shipmentId,
    createdByUser: userId,
  });

  if (!shipment) {
    const error = new Error(
      "Shipment not found or you are not authorized to edit it",
    );
    error.statusCode = 404;
    throw error;
  }

  if (!EDITABLE_STATUSES.includes(shipment.status)) {
    const error = new Error(
      "This shipment can no longer be edited because it has progressed beyond the editable stage",
    );
    error.statusCode = 400;
    throw error;
  }

  const user = await User.findById(userId);

  if (!user) {
    const error = new Error("Authenticated user not found");
    error.statusCode = 404;
    throw error;
  }

  // Update only permitted shipment fields
  shipment.sender = {
    name: shipmentData.senderName,
    email: user.email,
    phone: shipmentData.senderPhone,
  };

  shipment.receiver = {
    name: shipmentData.receiverName,
    email: shipmentData.receiverEmail,
    phone: shipmentData.receiverPhone,
  };

  shipment.pickupAddress = {
    address: shipmentData.pickupAddress,
    city: shipmentData.pickupCity,
    state: shipmentData.pickupState,
    pincode: shipmentData.pickupPincode,
    country: shipmentData.pickupCountry,
  };

  shipment.deliveryAddress = {
    address: shipmentData.deliveryAddress,
    city: shipmentData.deliveryCity,
    state: shipmentData.deliveryState,
    pincode: shipmentData.deliveryPincode,
    country: shipmentData.deliveryCountry,
  };

  shipment.items = shipmentData.items;

  shipment.packageWeight = shipmentData.packageWeight;
  shipment.packageLength = shipmentData.packageLength;
  shipment.packageWidth = shipmentData.packageWidth;
  shipment.packageHeight = shipmentData.packageHeight;

  shipment.packageDescription = shipmentData.packageDescription;

  shipment.lastModifiedBy = userId;

  return await shipment.save();
};

// Cancel an existing shipment
const cancelUserShipment = async (shipmentId, userId, reason = "") => {
  const shipment = await Shipment.findOne({
    shipmentId,
    createdByUser: userId,
  });

  if (!shipment) {
    const error = new Error(
      "Shipment not found or you are not authorized to cancel it",
    );
    error.statusCode = 404;
    throw error;
  }

  if (!CANCELLABLE_STATUSES.includes(shipment.status)) {
    const error = new Error(
      "This shipment can no longer be cancelled at its current stage",
    );
    error.statusCode = 400;
    throw error;
  }

  shipment.status = "Cancelled";
  shipment.cancelledAt = new Date();
  shipment.cancelledBy = userId;
  shipment.cancellationReason = reason;

  return await shipment.save();
};

// Retrieve shipment tracking details using Shipment ID
const getShipmentTracking = async (shipmentId) => {
  const shipment = await Shipment.findOne({ shipmentId }).select(
    "shipmentId status trackingHistory createdAt updatedAt sender.name receiver.name pickupAddress.city pickupAddress.country deliveryAddress.city deliveryAddress.country",
  );

  if (!shipment) {
    const error = new Error(
      "Shipment not found. Please check your Shipment ID.",
    );
    error.statusCode = 404;
    throw error;
  }

  // Support older shipments that don't have tracking history
  let trackingHistory = shipment.trackingHistory || [];

  if (trackingHistory.length === 0) {
    trackingHistory = [
      {
        status: shipment.status,
        updatedAt: shipment.updatedAt || shipment.createdAt,
        description: "Current shipment status.",
      },
    ];
  }

  return {
    shipmentId: shipment.shipmentId,
    status: shipment.status,
    createdAt: shipment.createdAt,
    updatedAt: shipment.updatedAt,
    trackingHistory,
    sender: shipment.sender,
    receiver: shipment.receiver,
    pickupAddress: shipment.pickupAddress,
    deliveryAddress: shipment.deliveryAddress,
  };
};

module.exports = {
  createShipment,
  getUserShipments,
  updateUserShipment,
  cancelUserShipment,
  getShipmentTracking,
};
