import { useState } from "react";
import { useAuth } from "../context/AuthContext";
import { Link } from "react-router-dom";
import IntlTelInput from "@intl-tel-input/react";
import "intl-tel-input/styles";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  User,
  Copy,
  MapPin,
  Package,
  ClipboardCheck,
  Truck,
  ShieldCheck,
  CheckCircle2,
} from "lucide-react";

import "../styles/GuestShipping.css";
import AddressSelector from "../components/AddressSelector";
import {
  createShipment,
  createUserShipment,
  updateUserShipment,
} from "../services/shipmentService";
const steps = [
  { title: "Sender Address", icon: User },
  { title: "Receiver Address", icon: MapPin },
  { title: "Package Details", icon: Package },
  { title: "Review & Confirm", icon: ClipboardCheck },
];

const initialData = {
  senderName: "",
  senderEmail: "",
  senderPhone: "",

  receiverName: "",
  receiverEmail: "",
  receiverPhone: "",

  pickupAddress: "",
  pickupCity: "",
  pickupState: "",
  pickupPincode: "",
  pickupCountry: "",

  deliveryAddress: "",
  deliveryCity: "",
  deliveryState: "",
  deliveryPincode: "",
  deliveryCountry: "",

  items: [
    {
      itemName: "",
      quantity: 1,
    },
  ],

  packageWeight: "",
  packageLength: "",
  packageWidth: "",
  packageHeight: "",
  packageDescription: "",
};

function GuestShipping({ isUser = false, editShipment = null }) {
  const { user } = useAuth();

  const isEditing = Boolean(editShipment?.shipmentId);

  const [currentStep, setCurrentStep] = useState(0);

  const [formData, setFormData] = useState(() => {
    if (editShipment) {
      return {
        senderName: editShipment.sender?.name || "",
        senderEmail: editShipment.sender?.email || "",
        senderPhone: editShipment.sender?.phone || "",

        receiverName: editShipment.receiver?.name || "",
        receiverEmail: editShipment.receiver?.email || "",
        receiverPhone: editShipment.receiver?.phone || "",

        pickupAddress: editShipment.pickupAddress?.address || "",
        pickupCity: editShipment.pickupAddress?.city || "",
        pickupState: editShipment.pickupAddress?.state || "",
        pickupPincode: editShipment.pickupAddress?.pincode || "",
        pickupCountry: editShipment.pickupAddress?.country || "",

        deliveryAddress: editShipment.deliveryAddress?.address || "",
        deliveryCity: editShipment.deliveryAddress?.city || "",
        deliveryState: editShipment.deliveryAddress?.state || "",
        deliveryPincode: editShipment.deliveryAddress?.pincode || "",
        deliveryCountry: editShipment.deliveryAddress?.country || "",

        items: editShipment.items?.map((item) => ({
          itemName: item.itemName,
          quantity: item.quantity,
        })) || [{ itemName: "", quantity: 1 }],

        packageWeight: String(editShipment.packageWeight ?? ""),
        packageLength: String(editShipment.packageLength ?? ""),
        packageWidth: String(editShipment.packageWidth ?? ""),
        packageHeight: String(editShipment.packageHeight ?? ""),
        packageDescription: editShipment.packageDescription || "",
      };
    }

    return {
      ...initialData,
      senderName: isUser ? user?.name || "" : "",
      senderEmail: isUser ? user?.email || "" : "",
    };
  });
  const [errors, setErrors] = useState({});
  const [submitted, setSubmitted] = useState(false);
  const [shipmentId, setShipmentId] = useState("");
  const [copied, setCopied] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState("");
  const [phoneValidity, setPhoneValidity] = useState(() => ({
    senderPhone: Boolean(editShipment?.sender?.phone),
    receiverPhone: Boolean(editShipment?.receiver?.phone),
  }));
  const updateField = (field, value) => {
    setFormData((prev) => ({
      ...prev,
      [field]: value,
    }));

    setErrors((prev) => ({
      ...prev,
      [field]: "",
    }));
  };

  // Add a new item type
  const addItem = () => {
    setFormData((prev) => ({
      ...prev,
      items: [
        ...prev.items,
        {
          itemName: "",
          quantity: 1,
        },
      ],
    }));
  };

  // Update an individual item
  const updateItem = (index, field, value) => {
    setFormData((prev) => ({
      ...prev,
      items: prev.items.map((item, i) =>
        i === index ? { ...item, [field]: value } : item,
      ),
    }));

    setErrors((prev) => ({
      ...prev,
      [`item-${index}-${field}`]: "",
    }));
  };

  // Remove an item
  const removeItem = (index) => {
    setFormData((prev) => ({
      ...prev,
      items: prev.items.filter((_, i) => i !== index),
    }));

    setErrors({});
  };

  // Calculate item totals
  const totalItemTypes = formData.items.length;

  const totalItemQuantity = formData.items.reduce(
    (total, item) => total + (Number(item.quantity) || 0),
    0,
  );
  const fieldsByStep = [
    [
      "senderName",
      "senderEmail",
      "senderPhone",
      "pickupAddress",
      "pickupCity",
      "pickupState",
      "pickupPincode",
      "pickupCountry",
    ],
    [
      "receiverName",
      "receiverEmail",
      "receiverPhone",
      "deliveryAddress",
      "deliveryCity",
      "deliveryState",
      "deliveryPincode",
      "deliveryCountry",
    ],
    ["packageWeight", "packageLength", "packageWidth", "packageHeight"],
  ];

  const validateStep = () => {
    const required = fieldsByStep[currentStep];
    const newErrors = {};

    required.forEach((field) => {
      if (!String(formData[field] ?? "").trim()) {
        newErrors[field] = "This field is required";
      }
    });

    const emailFields = {
      0: "senderEmail",
      1: "receiverEmail",
    };

    const emailField = emailFields[currentStep];

    if (
      emailField &&
      formData[emailField] &&
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData[emailField])
    ) {
      newErrors[emailField] = "Enter a valid email address";
    }

    const phoneFields = {
      0: "senderPhone",
      1: "receiverPhone",
    };

    const phoneField = phoneFields[currentStep];

    if (phoneField) {
      if (!formData[phoneField] || !phoneValidity[phoneField]) {
        newErrors[phoneField] = "Please enter a valid mobile number";
      }
    }

    if (currentStep === 0 || currentStep === 1) {
      const pincodeField =
        currentStep === 0 ? "pickupPincode" : "deliveryPincode";

      if (formData[pincodeField] && !/^\d{4,}$/.test(formData[pincodeField])) {
        newErrors[pincodeField] =
          "Enter a valid PIN code with at least 4 digits";
      }
    }

    if (currentStep === 2) {
      // Validate overall package measurements
      [
        "packageWeight",
        "packageLength",
        "packageWidth",
        "packageHeight",
      ].forEach((field) => {
        if (Number(formData[field]) <= 0) {
          newErrors[field] = "Enter a value greater than zero";
        }
      });

      // At least one item is required
      if (!formData.items.length) {
        newErrors.items = "Add at least one item";
      }

      // Validate individual items
      formData.items.forEach((item, index) => {
        if (!item.itemName.trim()) {
          newErrors[`item-${index}-itemName`] = "Enter the item name";
        }

        if (
          !Number.isInteger(Number(item.quantity)) ||
          Number(item.quantity) <= 0
        ) {
          newErrors[`item-${index}-quantity`] = "Enter a valid quantity";
        }
      });
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleNext = () => {
    if (!validateStep()) return;

    setCurrentStep((prev) => Math.min(prev + 1, steps.length - 1));
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handlePrevious = () => {
    setCurrentStep((prev) => Math.max(prev - 1, 0));
    setErrors({});
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleSubmit = async () => {
    if (isSubmitting) return;

    setIsSubmitting(true);
    setSubmitError("");

    try {
      const response = isEditing
        ? await updateUserShipment(editShipment.shipmentId, formData)
        : isUser
          ? await createUserShipment(formData)
          : await createShipment(formData);

      if (!response.success || !response.data?.shipmentId) {
        throw new Error("Invalid response received from server");
      }

      setShipmentId(response.data.shipmentId);
      setSubmitted(true);

      window.scrollTo({
        top: 0,
        behavior: "smooth",
      });
    } catch (error) {
      console.error("Shipment Submission Error:", error);

      const serverErrors = error.response?.data?.errors;

      const errorMessage = Array.isArray(serverErrors)
        ? serverErrors.join(", ")
        : error.response?.data?.message ||
          error.message ||
          "Unable to submit shipment. Please try again.";

      setSubmitError(errorMessage);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleCopyShipmentId = async () => {
    try {
      await navigator.clipboard.writeText(shipmentId);

      setCopied(true);

      window.setTimeout(() => {
        setCopied(false);
      }, 2000);
    } catch (error) {
      console.error("Unable to copy Shipment ID:", error);
    }
  };

  const Field = ({
    label,
    name,
    placeholder,
    type = "text",
    required = true,
  }) => (
    <div className="form-field">
      <label htmlFor={name}>
        {label}
        {required && <span> *</span>}
      </label>

      <input
        id={name}
        type={type === "tel" ? "text" : type}
        inputMode={type === "tel" ? "numeric" : undefined}
        maxLength={type === "tel" ? 10 : undefined}
        value={formData[name]}
        placeholder={placeholder}
        onChange={(e) => {
          let value = e.target.value;

          if (type === "tel") {
            value = value.replace(/\D/g, "").slice(0, 10);
          }

          updateField(name, value);
        }}
        className={errors[name] ? "input-error" : ""}
      />

      {errors[name] && <small className="error-text">{errors[name]}</small>}
    </div>
  );
  const PhoneField = ({ label, name, placeholder }) => (
    <div className="form-field">
      <label htmlFor={name}>
        {label}
        <span> *</span>
      </label>

      <IntlTelInput
        initialCountry="in"
        separateDialCode={true}
        loadUtils={() => import("intl-tel-input/utils")}
        value={formData[name]}
        onChangeNumber={(number) => updateField(name, number)}
        onChangeValidity={(isValid) => {
          setPhoneValidity((prev) => ({
            ...prev,
            [name]: isValid,
          }));
        }}
        inputProps={{
          id: name,
          placeholder,
          autoComplete: "tel",
        }}
      />

      {errors[name] && <small className="error-text">{errors[name]}</small>}
    </div>
  );
  const SelectField = ({ label, name, options }) => (
    <div className="form-field">
      <label htmlFor={name}>{label} *</label>

      <select
        id={name}
        value={formData[name]}
        onChange={(e) => updateField(name, e.target.value)}
      >
        {options.map((option) => (
          <option key={option} value={option}>
            {option}
          </option>
        ))}
      </select>
    </div>
  );

  const SectionTitle = ({ title, description }) => (
    <div className="form-section-title">
      <h2>{title}</h2>
      <p>{description}</p>
    </div>
  );

  const ReviewItem = ({ label, value }) => (
    <div className="review-item">
      <span>{label}</span>
      <strong>{value || "-"}</strong>
    </div>
  );

  if (submitted) {
    return (
      <>
        <main className="shipping-success">
          <div className="success-icon">
            <CheckCircle2 size={55} />
          </div>

          <span className="eyebrow">
            {isEditing
              ? "SHIPMENT DETAILS UPDATED"
              : "SHIPMENT DETAILS SUBMITTED"}
          </span>

          <h1>
            {isEditing
              ? "Your shipment has been updated!"
              : "Your shipment is registered!"}
          </h1>

          <p>
            {isEditing
              ? "Your shipment information has been successfully updated."
              : "Your shipment information has been successfully submitted. Keep your Shipment ID safe for tracking."}
          </p>

          <div className="shipment-id-card">
            <span className="shipment-id-label">YOUR SHIPMENT TRACKING ID</span>

            <h2>{shipmentId}</h2>

            <button
              type="button"
              className="copy-shipment-btn"
              onClick={handleCopyShipmentId}
            >
              {copied ? (
                <>
                  <Check size={18} />
                  Copied!
                </>
              ) : (
                <>
                  <Copy size={18} />
                  Copy Shipment ID
                </>
              )}
            </button>

            <div className="shipment-id-note">
              <ShieldCheck size={17} />
              <span>
                Save this ID. You will need it to track your shipment.
              </span>
            </div>
          </div>

          <div className="tracking-info">
            <Truck size={24} />

            <div>
              <h3>Track your shipment anytime</h3>
              <p>
                Use this Shipment ID on our Tracking page to check your shipment
                progress.
              </p>
            </div>
          </div>

          <Link to={isUser ? "/dashboard" : "/"} className="primary-btn">
            {isUser ? "Back to Dashboard" : "Back to Home"}
            <ArrowRight size={18} />
          </Link>
        </main>
      </>
    );
  }

  return (
    <>
      <main className="guest-shipping-page">
        <Link to={isUser ? "/dashboard" : "/logistics"} className="back-link">
          <ArrowLeft size={17} />
          {isUser ? "Back to Dashboard" : "Back to Shipping Options"}
        </Link>

        <div className="wizard-heading">
          <span className="eyebrow">
            {isEditing
              ? "EDIT SHIPMENT"
              : isUser
                ? "USER SHIPPING"
                : "GUEST SHIPPING"}
          </span>
          <h1>
            {isEditing ? (
              <>
                Update your shipment <span>details.</span>
              </>
            ) : (
              <>
                Let's get your shipment <span>moving.</span>
              </>
            )}
          </h1>
          <p>Provide the following information to prepare your shipment.</p>
        </div>

        {/* Progress Indicator */}

        <section className="wizard-progress">
          <div className="progress-top">
            <div>
              <span className="progress-caption">YOUR PROGRESS</span>
              <h3>
                Step {currentStep + 1} of {steps.length}
              </h3>
            </div>

            <strong>
              {Math.round(((currentStep + 1) / steps.length) * 100)}%
            </strong>
          </div>

          <div className="progress-track">
            <div
              className="progress-fill"
              style={{
                width: `${((currentStep + 1) / steps.length) * 100}%`,
              }}
            />
          </div>

          <div className="step-indicators">
            {steps.map((step, index) => {
              const Icon = step.icon;
              const completed = index < currentStep;
              const active = index === currentStep;

              return (
                <div
                  key={step.title}
                  className={`step-indicator ${
                    active ? "active" : ""
                  } ${completed ? "completed" : ""}`}
                >
                  <div className="step-icon">
                    {completed ? <Check size={18} /> : <Icon size={18} />}
                  </div>

                  <span>{step.title}</span>
                </div>
              );
            })}
          </div>
        </section>

        {/* Form Container */}

        <section className="wizard-form">
          {/* Step 1: Sender */}

          {/* STEP 1: SENDER DETAILS & PICKUP ADDRESS */}

          {currentStep === 0 && (
            <>
              {SectionTitle({
                title: "Sender Information",
                description: "Enter your contact details and pickup address.",
              })}

              {/* Sender Details */}
              <div className="form-grid">
                {Field({
                  label: "Full Name",
                  name: "senderName",
                  placeholder: "Enter sender's full name",
                })}

                {Field({
                  label: "Email Address",
                  name: "senderEmail",
                  placeholder: "sender@example.com",
                  type: "email",
                })}

                {PhoneField({
                  label: "Phone Number",
                  name: "senderPhone",
                  placeholder: "Enter mobile number",
                })}
              </div>

              {/* Pickup Address */}
              <div className="address-section">
                <div className="address-section-heading">
                  <h3>Pickup Address</h3>
                  <p>Where should we collect your shipment?</p>
                </div>

                {Field({
                  label: "Street Address",
                  name: "pickupAddress",
                  placeholder: "House number, street, area",
                })}

                <AddressSelector
                  prefix="pickup"
                  formData={formData}
                  updateField={updateField}
                  errors={errors}
                />
                <div className="form-grid">
                  {Field({
                    label: "PIN Code",
                    name: "pickupPincode",
                    placeholder: "PIN/ZIP code",
                  })}
                </div>
              </div>
            </>
          )}

          {/* STEP 2: RECEIVER DETAILS & DELIVERY ADDRESS */}
          {currentStep === 1 && (
            <>
              {SectionTitle({
                title: "Receiver Information",
                description:
                  "Enter the recipient's contact details and delivery address.",
              })}

              {/* Receiver Details */}
              <div className="form-grid">
                {Field({
                  label: "Full Name",
                  name: "receiverName",
                  placeholder: "Enter receiver's full name",
                })}

                {Field({
                  label: "Email Address",
                  name: "receiverEmail",
                  placeholder: "receiver@example.com",
                  type: "email",
                })}

                {PhoneField({
                  label: "Phone Number",
                  name: "receiverPhone",
                  placeholder: "10-digit mobile number",
                })}
              </div>

              {/* Delivery Address */}
              <div className="address-section">
                <div className="address-section-heading">
                  <h3>Delivery Address</h3>
                  <p>Where should we deliver your shipment?</p>
                </div>

                {Field({
                  label: "Street Address",
                  name: "deliveryAddress",
                  placeholder: "House number, street, area",
                })}

                <AddressSelector
                  prefix="delivery"
                  formData={formData}
                  updateField={updateField}
                  errors={errors}
                />
                <div className="form-grid">
                  {Field({
                    label: "PIN Code",
                    name: "deliveryPincode",
                    placeholder: "PIN/ZIP code",
                  })}
                </div>
              </div>
            </>
          )}
          {/* STEP 3: PACKAGE DETAILS */}

          {/* STEP 3: PACKAGE DETAILS */}
          {currentStep === 2 && (
            <>
              {SectionTitle({
                title: "Package Information",
                description:
                  "Add the items you are shipping and provide the overall package measurements.",
              })}

              {/* SHIPMENT ITEMS */}
              <div className="shipment-items-section">
                <div className="shipment-items-heading">
                  <div>
                    <h3>Shipment Items</h3>
                    <p>Add each different type of item and its quantity.</p>
                  </div>

                  <button
                    type="button"
                    className="add-item-btn"
                    onClick={addItem}
                  >
                    + Add Item
                  </button>
                </div>

                {formData.items.map((item, index) => (
                  <div className="shipment-item-row" key={index}>
                    <div className="form-field item-name-field">
                      <label>
                        Item Name <span>*</span>
                      </label>

                      <input
                        type="text"
                        placeholder="e.g. Books, Electronics, Clothes"
                        value={item.itemName}
                        onChange={(e) =>
                          updateItem(index, "itemName", e.target.value)
                        }
                        className={
                          errors[`item-${index}-itemName`] ? "input-error" : ""
                        }
                      />

                      {errors[`item-${index}-itemName`] && (
                        <small className="error-text">
                          {errors[`item-${index}-itemName`]}
                        </small>
                      )}
                    </div>

                    <div className="form-field item-quantity-field">
                      <label>
                        Quantity <span>*</span>
                      </label>

                      <input
                        type="number"
                        min="1"
                        step="1"
                        placeholder="Quantity"
                        value={item.quantity}
                        onChange={(e) =>
                          updateItem(index, "quantity", e.target.value)
                        }
                        className={
                          errors[`item-${index}-quantity`] ? "input-error" : ""
                        }
                      />

                      {errors[`item-${index}-quantity`] && (
                        <small className="error-text">
                          {errors[`item-${index}-quantity`]}
                        </small>
                      )}
                    </div>

                    <button
                      type="button"
                      className="remove-item-btn"
                      onClick={() => removeItem(index)}
                      disabled={formData.items.length === 1}
                      title="Remove item"
                    >
                      Remove
                    </button>
                  </div>
                ))}

                {errors.items && (
                  <small className="error-text">{errors.items}</small>
                )}

                {/* ITEM SUMMARY */}
                <div className="shipment-item-summary">
                  <div>
                    <span>Different item types</span>
                    <strong>{totalItemTypes}</strong>
                  </div>

                  <div>
                    <span>Total item quantity</span>
                    <strong>{totalItemQuantity}</strong>
                  </div>
                </div>
              </div>

              {/* OVERALL PACKAGE MEASUREMENTS */}
              <div className="package-measurements-section">
                <h3>Package Measurements</h3>
                <p>Enter the measurements of the complete shipment package.</p>

                <div className="form-grid">
                  {Field({
                    label: "Total Weight (kg)",
                    name: "packageWeight",
                    placeholder: "Enter total weight",
                    type: "number",
                  })}

                  {Field({
                    label: "Length (cm)",
                    name: "packageLength",
                    placeholder: "Length",
                    type: "number",
                  })}

                  {Field({
                    label: "Width (cm)",
                    name: "packageWidth",
                    placeholder: "Width",
                    type: "number",
                  })}

                  {Field({
                    label: "Height (cm)",
                    name: "packageHeight",
                    placeholder: "Height",
                    type: "number",
                  })}
                </div>

                {Field({
                  label: "Additional Package Description",
                  name: "packageDescription",
                  placeholder: "Any additional information about the shipment",
                  required: false,
                })}
              </div>
            </>
          )}

          {/* STEP 4: REVIEW & CONFIRM */}
          {currentStep === 3 && (
            <>
              {SectionTitle({
                title: "Review Your Shipment",
                description:
                  "Verify all the information before confirming your shipment.",
              })}

              <div className="review-section">
                <div className="review-group">
                  <h3>Sender Details</h3>

                  {ReviewItem({ label: "Name", value: formData.senderName })}
                  {ReviewItem({ label: "Email", value: formData.senderEmail })}
                  {ReviewItem({ label: "Phone", value: formData.senderPhone })}
                </div>

                <div className="review-group">
                  <h3>Pickup Address</h3>

                  {ReviewItem({
                    label: "Address",
                    value: formData.pickupAddress,
                  })}
                  {ReviewItem({ label: "City", value: formData.pickupCity })}
                  {ReviewItem({ label: "State", value: formData.pickupState })}
                  {ReviewItem({
                    label: "PIN Code",
                    value: formData.pickupPincode,
                  })}
                  {ReviewItem({
                    label: "Country",
                    value: formData.pickupCountry,
                  })}
                </div>

                <div className="review-group">
                  <h3>Receiver Details</h3>

                  {ReviewItem({ label: "Name", value: formData.receiverName })}
                  {ReviewItem({
                    label: "Email",
                    value: formData.receiverEmail,
                  })}
                  {ReviewItem({
                    label: "Phone",
                    value: formData.receiverPhone,
                  })}
                </div>

                <div className="review-group">
                  <h3>Delivery Address</h3>

                  {ReviewItem({
                    label: "Address",
                    value: formData.deliveryAddress,
                  })}
                  {ReviewItem({ label: "City", value: formData.deliveryCity })}
                  {ReviewItem({
                    label: "State",
                    value: formData.deliveryState,
                  })}
                  {ReviewItem({
                    label: "PIN Code",
                    value: formData.deliveryPincode,
                  })}
                  {ReviewItem({
                    label: "Country",
                    value: formData.deliveryCountry,
                  })}
                </div>

                <div className="review-group">
                  <h3>Package Details</h3>

                  <div className="review-item">
                    <span>Different Item Types</span>
                    <strong>{totalItemTypes}</strong>
                  </div>

                  <div className="review-item">
                    <span>Total Item Quantity</span>
                    <strong>{totalItemQuantity}</strong>
                  </div>

                  {formData.items.map((item, index) => (
                    <div className="review-item" key={index}>
                      <span>{item.itemName || "Unnamed Item"}</span>
                      <strong>Qty: {item.quantity}</strong>
                    </div>
                  ))}

                  {ReviewItem({
                    label: "Total Weight",
                    value: `${formData.packageWeight} kg`,
                  })}

                  {ReviewItem({
                    label: "Dimensions",
                    value: `${formData.packageLength} × ${formData.packageWidth} × ${formData.packageHeight} cm`,
                  })}

                  {ReviewItem({
                    label: "Description",
                    value: formData.packageDescription,
                  })}
                </div>
              </div>
            </>
          )}

          {/* Navigation Buttons */}
          {submitError && <div className="submission-error">{submitError}</div>}
          <div className="wizard-actions">
            <button
              className="wizard-back-btn"
              onClick={handlePrevious}
              disabled={currentStep === 0}
            >
              <ArrowLeft size={18} /> Previous
            </button>

            {currentStep < steps.length - 1 ? (
              <button className="wizard-next-btn" onClick={handleNext}>
                Continue <ArrowRight size={18} />
              </button>
            ) : (
              <button
                className="wizard-next-btn"
                onClick={handleSubmit}
                disabled={isSubmitting}
              >
                {isSubmitting
                  ? isEditing
                    ? "Saving Changes..."
                    : "Submitting..."
                  : isEditing
                    ? "Save Changes"
                    : "Submit Details"}
                <Check size={18} />
              </button>
            )}
          </div>
        </section>

        <div className="wizard-security">
          <ShieldCheck size={18} />
          Your information is used to prepare your shipment.
        </div>
      </main>
    </>
  );
}

export default GuestShipping;
