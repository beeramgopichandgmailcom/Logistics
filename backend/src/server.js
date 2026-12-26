
const express = require("express");
const cors = require("cors");
require("dotenv").config();
const mongoose = require("mongoose");
const cookieParser = require("cookie-parser");

const app = express();
const connectDB = require("./config/db");
const authRoutes = require("./routes/authRoutes");
const shipmentRoutes = require("./routes/shipmentRoutes");
const PORT = process.env.PORT || 5000;
const CSC_BASE_URL = "https://api.countrystatecity.in/v1";
const CACHE_DURATION = 24 * 60 * 60 * 1000; // 24 hours

// In-memory cache
const locationCache = new Map();

// Middleware
app.use(
  cors({
    origin: "http://localhost:5173",
    credentials: true
  })
);

app.use(express.json());
app.use(cookieParser());
//Auth routes
app.use("/api/auth", authRoutes);
// Shipment routes
app.use("/api/shipments", shipmentRoutes);
// Basic health check
app.get("/api/health", (req, res) => {
  res.status(200).json({
    success: true,
    message: "Logistics backend is running",
    database: {
      name: mongoose.connection.name || null,
      status:
        mongoose.connection.readyState === 1
          ? "connected"
          : "disconnected"
    }
  });
});

// Fetch data from CountryStateCity API
const fetchLocationData = async (apiPath) => {
  const cacheKey = apiPath;

  // Return cached data if available
  const cachedData = locationCache.get(cacheKey);

  if (cachedData && Date.now() < cachedData.expiresAt) {
    return cachedData.data;
  }

  const response = await fetch(`${CSC_BASE_URL}${apiPath}`, {
    method: "GET",
    headers: {
      "X-CSCAPI-KEY": process.env.CSC_API_KEY
    }
  });

  if (!response.ok) {
    const error = new Error("Location provider request failed");
    error.status = response.status;
    throw error;
  }

  const data = await response.json();

  // Cache successful responses for 24 hours
  locationCache.set(cacheKey, {
    data,
    expiresAt: Date.now() + CACHE_DURATION
  });

  return data;
};

// 1. Get all countries
app.get("/api/locations/countries", async (req, res) => {
  try {
    const countries = await fetchLocationData("/countries");

    res.status(200).json({
      success: true,
      count: countries.length,
      data: countries
    });
  } catch (error) {
    console.error("Countries API Error:", error.message);

    res.status(error.status === 401 ? 500 : 502).json({
      success: false,
      message: "Unable to fetch countries"
    });
  }
});

// Validate ISO country code
const isValidCountryCode = (code) => /^[A-Z]{2}$/.test(code);

// 2. Get states of a country
app.get("/api/locations/:countryCode/states", async (req, res) => {
  try {
    const countryCode = req.params.countryCode.toUpperCase();

    if (!isValidCountryCode(countryCode)) {
      return res.status(400).json({
        success: false,
        message: "Invalid country code"
      });
    }

    const states = await fetchLocationData(
      `/countries/${countryCode}/states`
    );

    res.status(200).json({
      success: true,
      count: states.length,
      data: states
    });
  } catch (error) {
    console.error("States API Error:", error.message);

    res.status(error.status === 401 ? 500 : 502).json({
      success: false,
      message: "Unable to fetch states"
    });
  }
});

// Get cities directly by country (for countries without states)
app.get("/api/locations/:countryCode/cities", async (req, res) => {
  try {
    const countryCode = req.params.countryCode.toUpperCase();

    if (!isValidCountryCode(countryCode)) {
      return res.status(400).json({
        success: false,
        message: "Invalid country code"
      });
    }

    const cities = await fetchLocationData(
      `/countries/${countryCode}/cities`
    );

    res.status(200).json({
      success: true,
      count: cities.length,
      data: cities
    });
  } catch (error) {
    console.error("Country Cities API Error:", {
  message: error.message,
  status: error.status
});

res.status(error.status || 502).json({
  success: false,
  message: "Unable to fetch cities",
  providerStatus: error.status || null
});
  }
});
// 3. Get cities of a state
app.get(
  "/api/locations/:countryCode/states/:stateCode/cities",
  async (req, res) => {
    try {
      const countryCode = req.params.countryCode.toUpperCase();
      const stateCode = req.params.stateCode.toUpperCase();

      if (
        !isValidCountryCode(countryCode) ||
        !/^[A-Z0-9-]+$/.test(stateCode)
      ) {
        return res.status(400).json({
          success: false,
          message: "Invalid country or state code"
        });
      }

      const cities = await fetchLocationData(
        `/countries/${countryCode}/states/${stateCode}/cities`
      );

      res.status(200).json({
        success: true,
        count: cities.length,
        data: cities
      });
    } catch (error) {
      console.error("Cities API Error:", error.message);

      res.status(error.status === 401 ? 500 : 502).json({
        success: false,
        message: "Unable to fetch cities"
      });
    }
  }
);

// Start server
// Connect to MongoDB before starting the server
const startServer = async () => {
  await connectDB();

  app.listen(PORT, () => {
    console.log(`Logistics backend running on http://localhost:${PORT}`);
  });
};

startServer();
