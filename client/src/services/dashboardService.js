import axios from "axios";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000/api";

// Retrieve outgoing and incoming shipments
export const getUserShipments = async () => {
  const response = await axios.get(
    `${API_URL}/shipments/my-shipments`,
    {
      withCredentials: true
    }
  );

  return response.data;
};
