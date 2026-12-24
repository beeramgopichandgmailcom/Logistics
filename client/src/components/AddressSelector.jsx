
import { useEffect, useState } from "react";
import axios from "axios";
import Select from "react-select";

const API_URL = "http://localhost:5000/api/locations";

const AddressSelector = ({
  prefix,
  formData,
  updateField,
  errors
}) => {
  const countryField = `${prefix}Country`;
  const stateField = `${prefix}State`;
  const cityField = `${prefix}City`;

  const selectedCountry = formData[countryField];
  const selectedState = formData[stateField];
  const selectedCity = formData[cityField];

  const [countries, setCountries] = useState([]);
  const [states, setStates] = useState([]);
  const [cities, setCities] = useState([]);

  const [loadingCountries, setLoadingCountries] = useState(false);
  const [loadingStates, setLoadingStates] = useState(false);
  const [loadingCities, setLoadingCities] = useState(false);

  const [locationError, setLocationError] = useState("");

  // Fetch countries
  useEffect(() => {
    const fetchCountries = async () => {
      try {
        setLoadingCountries(true);

        const response = await axios.get(`${API_URL}/countries`);

        setCountries(
          (response.data.data || []).map((country) => ({
            value: country.iso2,
            label: country.name
          }))
        );
      } catch (error) {
        console.error("Countries fetch error:", error);
        setLocationError("Unable to load countries.");
      } finally {
        setLoadingCountries(false);
      }
    };

    fetchCountries();
  }, []);

  // Fetch states when country changes
  useEffect(() => {
    if (!selectedCountry) {
      setStates([]);
      setCities([]);
      return;
    }

    let cancelled = false;

    const fetchStates = async () => {
      try {
        setLoadingStates(true);
        setLoadingCities(false);
        setLocationError("");
        setStates([]);
        setCities([]);

        const response = await axios.get(
          `${API_URL}/${selectedCountry}/states`
        );

        if (cancelled) return;

        const stateData = response.data.data || [];

        setStates(
          stateData.map((state) => ({
            value: state.iso2,
            label: state.name
          }))
        );
      } catch (error) {
        if (!cancelled) {
          console.error("States fetch error:", error);
          setLocationError("Unable to load states or regions.");
        }
      } finally {
        if (!cancelled) {
          setLoadingStates(false);
        }
      }
    };

    fetchStates();

    return () => {
      cancelled = true;
    };
  }, [selectedCountry]);

  // Fetch cities when state changes
  useEffect(() => {
    if (!selectedCountry || !selectedState) {
      setCities([]);
      return;
    }

    let cancelled = false;

    const fetchCities = async () => {
      try {
        setLoadingCities(true);
        setLocationError("");

        const response = await axios.get(
          `${API_URL}/${selectedCountry}/states/${selectedState}/cities`
        );

        if (!cancelled) {
          setCities(
            (response.data.data || []).map((city) => ({
              value: city.name,
              label: city.name
            }))
          );
        }
      } catch (error) {
        if (!cancelled) {
          console.error("Cities fetch error:", error);
          setLocationError("Unable to load cities.");
        }
      } finally {
        if (!cancelled) {
          setLoadingCities(false);
        }
      }
    };

    fetchCities();

    return () => {
      cancelled = true;
    };
  }, [selectedCountry, selectedState]);

  const handleCountryChange = (option) => {
    updateField(countryField, option?.value || "");
    updateField(stateField, "");
    updateField(cityField, "");
    setStates([]);
    setCities([]);
  };

  const handleStateChange = (option) => {
    updateField(stateField, option?.value || "");
    updateField(cityField, "");
    setCities([]);
  };

  const selectStyles = {
    control: (base, state) => ({
      ...base,
      minHeight: "48px",
      borderRadius: "8px",
      borderColor: state.isFocused ? "#2563eb" : "#dce2ea",
      boxShadow: state.isFocused ? "0 0 0 1px #2563eb" : "none",
      "&:hover": {
        borderColor: "#2563eb"
      }
    }),

    menu: (base) => ({
      ...base,
      zIndex: 20
    }),

    menuPortal: (base) => ({
      ...base,
      zIndex: 9999
    }),

    option: (base, state) => ({
      ...base,
      backgroundColor: state.isSelected
        ? "#2563eb"
        : state.isFocused
        ? "#eff6ff"
        : "#fff",
      color: state.isSelected ? "#fff" : "#17243a",
      cursor: "pointer"
    }),

    placeholder: (base) => ({
      ...base,
      color: "#94a3b8",
      fontSize: "14px"
    }),

    singleValue: (base) => ({
      ...base,
      color: "#17243a",
      fontSize: "14px"
    })
  };

  const getSelectedOption = (options, value) =>
    options.find((option) => option.value === value) || null;

  return (
    <div className="location-selector">

      {/* Country */}
      <div className="form-field">
        <label>
          Country <span>*</span>
        </label>

        <Select
          options={countries}
          value={getSelectedOption(countries, selectedCountry)}
          onChange={handleCountryChange}
          placeholder="Search or select country..."
          isLoading={loadingCountries}
          isClearable
          isSearchable
          styles={selectStyles}
          menuPortalTarget={document.body}
        />

        {errors[countryField] && (
          <small className="error-text">
            {errors[countryField]}
          </small>
        )}
      </div>

      {/* State / Province / Region */}
      {selectedCountry && (
        <div className="form-field">
          <label>
            State / Province / Region
            {states.length > 0 && <span> *</span>}
          </label>

          <Select
            options={states}
            value={getSelectedOption(states, selectedState)}
            onChange={handleStateChange}
            placeholder={
              loadingStates
                ? "Loading regions..."
                : states.length
                ? "Search or select region..."
                : "No regions available"
            }
            isLoading={loadingStates}
            isDisabled={loadingStates || states.length === 0}
            isClearable
            isSearchable
            styles={selectStyles}
            menuPortalTarget={document.body}
          />

          {errors[stateField] && (
            <small className="error-text">
              {errors[stateField]}
            </small>
          )}
        </div>
      )}

      {/* City */}
      {selectedCountry && (
        <div className="form-field">
          <label>
            City <span>*</span>
          </label>

          <Select
            options={cities}
            value={getSelectedOption(cities, selectedCity)}
            onChange={(option) =>
              updateField(cityField, option?.value || "")
            }
            placeholder={
              loadingCities
                ? "Loading cities..."
                : selectedState
                ? "Search or select city..."
                : states.length === 0
                ? "City lookup unavailable for this country"
                : "Select a region first"
            }
            isLoading={loadingCities}
            isDisabled={
              loadingCities ||
              !selectedCountry ||
              (states.length > 0 && !selectedState)
            }
            isClearable
            isSearchable
            styles={selectStyles}
            menuPortalTarget={document.body}
            noOptionsMessage={() => "No matching cities found"}
          />

          {errors[cityField] && (
            <small className="error-text">
              {errors[cityField]}
            </small>
          )}
        </div>
      )}

      {locationError && (
        <small className="error-text">
          {locationError}
        </small>
      )}

    </div>
  );
};

export default AddressSelector;
