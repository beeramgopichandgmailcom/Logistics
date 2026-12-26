
import axios from "axios";

const API_URL =
  import.meta.env.VITE_API_URL || "http://localhost:5000/api";

// Guest shipment creation
export const createShipment = async (shipmentData) => {
  const response = await axios.post(
    `${API_URL}/shipments`,
    shipmentData
  );

  return response.data;
};

// Authenticated user shipment creation
export const createUserShipment = async (shipmentData) => {
  const response = await axios.post(
    `${API_URL}/shipments/user`,
    shipmentData,
    {
      withCredentials: true
    }
  );

  return response.data;
};
