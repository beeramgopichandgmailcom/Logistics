const mongoose = require("mongoose");
const crypto = require("crypto");

// Individual shipment items
const itemSchema = new mongoose.Schema(
  {
    itemName: {
      type: String,
      required: [true, "Item name is required"],
      trim: true,
    },
    quantity: {
      type: Number,
      required: [true, "Item quantity is required"],
      min: [1, "Quantity must be at least 1"],
      validate: {
        validator: Number.isInteger,
        message: "Quantity must be a whole number",
      },
    },
  },
  { _id: false },
);

// Sender and receiver contact details
const contactSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },
    email: {
      type: String,
      trim: true,
      lowercase: true,
    },
    phone: {
      type: String,
      required: true,
      trim: true,
    },
  },
  { _id: false },
);

// Pickup and delivery addresses
const addressSchema = new mongoose.Schema(
  {
    address: {
      type: String,
      required: true,
      trim: true,
    },
    city: {
      type: String,
      required: true,
      trim: true,
    },
    state: {
      type: String,
      default: "",
      trim: true,
    },
    pincode: {
      type: String,
      required: true,
      trim: true,
    },
    country: {
      type: String,
      required: true,
      uppercase: true,
      trim: true,
    },
  },
  { _id: false },
);

// Shipment tracking history
const trackingHistorySchema = new mongoose.Schema(
  {
    status: {
      type: String,
      enum: [
        "Shipment Created",
        "Pickup Scheduled",
        "Picked Up",
        "In Transit",
        "Out for Delivery",
        "Delivered",
        "Cancelled",
      ],
      required: true,
    },

    updatedAt: {
      type: Date,
      default: Date.now,
    },

    description: {
      type: String,
      trim: true,
      default: "",
    },
  },
  { _id: false },
);

// Main Shipment Schema
const shipmentSchema = new mongoose.Schema(
  {
    shipmentId: {
      type: String,
      unique: true,
      index: true,
      immutable: true,
    },

    createdBy: {
      type: String,
      required: true,
      trim: true,
      default: "Guest",
      index: true,
    },

    createdByUser: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },

    sender: {
      type: contactSchema,
      required: true,
    },

    receiver: {
      type: contactSchema,
      required: true,
    },

    pickupAddress: {
      type: addressSchema,
      required: true,
    },

    deliveryAddress: {
      type: addressSchema,
      required: true,
    },

    items: {
      type: [itemSchema],
      required: true,
      validate: {
        validator: (items) => items.length > 0,
        message: "At least one shipment item is required",
      },
    },

    packageWeight: {
      type: Number,
      required: true,
      min: [0.01, "Package weight must be greater than zero"],
    },

    packageLength: {
      type: Number,
      required: true,
      min: [0.01, "Package length must be greater than zero"],
    },

    packageWidth: {
      type: Number,
      required: true,
      min: [0.01, "Package width must be greater than zero"],
    },

    packageHeight: {
      type: Number,
      required: true,
      min: [0.01, "Package height must be greater than zero"],
    },

    packageDescription: {
      type: String,
      trim: true,
      default: "",
    },

    status: {
      type: String,
      enum: [
        "Shipment Created",
        "Pickup Scheduled",
        "Picked Up",
        "In Transit",
        "Out for Delivery",
        "Delivered",
        "Cancelled",
      ],
      default: "Shipment Created",
    },

    trackingHistory: {
      type: [trackingHistorySchema],
      default: [],
    },
    // Shipment modification information
    lastModifiedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },

    // Shipment cancellation information
    cancelledAt: {
      type: Date,
      default: null,
    },

    cancelledBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },

    cancellationReason: {
      type: String,
      trim: true,
      default: "",
      maxlength: [300, "Cancellation reason cannot exceed 300 characters"],
    },
  },

  {
    timestamps: true,
  },
);
shipmentSchema.index({ "receiver.email": 1 });
// Generate a Shipment ID automatically if one isn't supplied
shipmentSchema.pre("validate", function () {
  // Record the initial shipment status
  if (this.isNew && this.trackingHistory.length === 0) {
    this.trackingHistory.push({
      status: this.status,
      updatedAt: new Date(),
      description: "Shipment has been created.",
    });
  }

  // Record every subsequent status change
  else if (!this.isNew && this.isModified("status")) {
    this.trackingHistory.push({
      status: this.status,
      updatedAt: new Date(),
      description: `Shipment status changed to ${this.status}.`,
    });
  }

  // Generate Shipment ID if one isn't supplied
  if (!this.shipmentId) {
    const now = new Date();

    const datePart = [
      now.getFullYear(),
      String(now.getMonth() + 1).padStart(2, "0"),
      String(now.getDate()).padStart(2, "0"),
    ].join("");

    const timePart = [
      String(now.getHours()).padStart(2, "0"),
      String(now.getMinutes()).padStart(2, "0"),
      String(now.getSeconds()).padStart(2, "0"),
    ].join("");

    const randomPart = crypto.randomBytes(4).toString("hex").toUpperCase();

    this.shipmentId = `LOG-${datePart}-${timePart}-${randomPart}`;
  }
});

const Shipment = mongoose.model("Shipment", shipmentSchema);

module.exports = Shipment;
