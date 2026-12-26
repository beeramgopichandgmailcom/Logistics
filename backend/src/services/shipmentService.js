const Shipment = require("../models/Shipment");
const User = require("../models/User");

// Create Shipment
const createShipment = async (shipmentData, userId = null) => {
  let createdBy = "Guest";
  let createdByUser = null;
  let senderEmail = shipmentData.senderEmail;

  // Identify authenticated user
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

  const savedShipment = await shipment.save();

  return savedShipment;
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
    Shipment.find({ createdBy: email }).sort({ createdAt: -1 }),

    Shipment.find({ "receiver.email": email }).sort({ createdAt: -1 }),
  ]);

  return {
    outgoingShipments,
    incomingShipments,
  };
};

module.exports = {
  createShipment,
  getUserShipments,
};
