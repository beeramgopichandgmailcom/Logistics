import axios from "axios";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000/api";

// Guest shipment creation
export const createShipment = async (shipmentData) => {
  const response = await axios.post(`${API_URL}/shipments`, shipmentData);

  return response.data;
};

// Authenticated user shipment creation
export const createUserShipment = async (shipmentData) => {
  const response = await axios.post(`${API_URL}/shipments/user`, shipmentData, {
    withCredentials: true,
  });

  return response.data;
};

// Update authenticated user's shipment
export const updateUserShipment = async (shipmentId, shipmentData) => {
  const response = await axios.put(
    `${API_URL}/shipments/${shipmentId}`,
    shipmentData,
    {
      withCredentials: true,
    },
  );

  return response.data;
};

// Cancel authenticated user's shipment
export const cancelUserShipment = async (shipmentId, reason = "") => {
  const response = await axios.patch(
    `${API_URL}/shipments/${shipmentId}/cancel`,
    { reason },
    {
      withCredentials: true,
    },
  );

  return response.data;
};

// Track shipment using Shipment ID (Public)
export const getShipmentTracking = async (shipmentId) => {
  const response = await axios.get(
    `${API_URL}/shipments/track/${encodeURIComponent(shipmentId)}`,
  );

  return response.data;
};
