
const Shipment = require("../models/Shipment");

const createShipment = async (shipmentData) => {
  const shipment = new Shipment({
    createdBy: "Guest",
    createdByUser: null,

    sender: {
      name: shipmentData.senderName,
      email: shipmentData.senderEmail,
      phone: shipmentData.senderPhone
    },

    receiver: {
      name: shipmentData.receiverName,
      email: shipmentData.receiverEmail,
      phone: shipmentData.receiverPhone
    },

    pickupAddress: {
      address: shipmentData.pickupAddress,
      city: shipmentData.pickupCity,
      state: shipmentData.pickupState,
      pincode: shipmentData.pickupPincode,
      country: shipmentData.pickupCountry
    },

    deliveryAddress: {
      address: shipmentData.deliveryAddress,
      city: shipmentData.deliveryCity,
      state: shipmentData.deliveryState,
      pincode: shipmentData.deliveryPincode,
      country: shipmentData.deliveryCountry
    },

    items: shipmentData.items,

    packageWeight: shipmentData.packageWeight,
    packageLength: shipmentData.packageLength,
    packageWidth: shipmentData.packageWidth,
    packageHeight: shipmentData.packageHeight,

    packageDescription: shipmentData.packageDescription
  });

  const savedShipment = await shipment.save();

  return savedShipment;
};

module.exports = {
  createShipment
};
