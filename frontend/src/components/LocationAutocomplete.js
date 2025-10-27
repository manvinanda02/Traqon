import React, { useState, useEffect, useRef } from 'react';
import { FaMapMarkerAlt } from 'react-icons/fa';
import './LocationAutocomplete.css';

const LocationAutocomplete = ({ value, onChange, onSelect, placeholder, error, onMapClick }) => {
  const [suggestions, setSuggestions] = useState([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [inputValue, setInputValue] = useState(value || '');
  const inputRef = useRef(null);
  const searchTimeout = useRef(null);

  useEffect(() => {
    setInputValue(value || '');
  }, [value]);

  const searchLocation = async (query) => {
    try {
      const response = await fetch(
        `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(
          query
        )}&countrycodes=in&limit=5`,
        {
          headers: {
            'Accept-Language': 'en-US,en;q=0.9',
          },
        }
      );
      const data = await response.json();
      return data;
    } catch (error) {
      console.error('Error fetching location suggestions:', error);
      return [];
    }
  };

  const handleInputChange = async (e) => {
    const input = e.target.value;
    setInputValue(input);
    
    // Call the parent's onChange handler
    if (onChange) {
      onChange(e);
    }

    // Clear previous timeout
    if (searchTimeout.current) {
      clearTimeout(searchTimeout.current);
    }

    if (input.length > 2) {
      // Set a new timeout to debounce the search
      searchTimeout.current = setTimeout(async () => {
        const results = await searchLocation(input);
        setSuggestions(results);
        setShowSuggestions(true);
      }, 300); // 300ms debounce
    } else {
      setSuggestions([]);
      setShowSuggestions(false);
    }
  };

  const handleSuggestionClick = (suggestion) => {
    const location = {
      address: suggestion.display_name,
      coordinates: {
        lat: parseFloat(suggestion.lat),
        lng: parseFloat(suggestion.lon)
      }
    };
    setInputValue(suggestion.display_name);
    setShowSuggestions(false);
    if (onSelect) {
      onSelect(location);
    }
  };

  return (
    <div className="location-autocomplete">
      <div className="input-with-icon">
        <input
          ref={inputRef}
          type="text"
          value={inputValue}
          onChange={handleInputChange}
          onFocus={() => inputValue.length > 2 && setShowSuggestions(true)}
          onBlur={() => setTimeout(() => setShowSuggestions(false), 200)}
          placeholder={placeholder}
          className={`modern-input ${error ? 'error' : ''}`}
        />
        <FaMapMarkerAlt
          className="location-icon clickable"
          onClick={onMapClick}
          title="Pick location on map"
        />
      </div>
      {showSuggestions && suggestions.length > 0 && (
        <div className="suggestions-list">
          {suggestions.map((suggestion) => (
            <div
              key={suggestion.place_id}
              className="suggestion-item"
              onClick={() => handleSuggestionClick(suggestion)}
            >
              {suggestion.display_name}
            </div>
          ))}
        </div>
      )}
      {error && <span className="error-text">{error}</span>}
    </div>
  );
};

export default LocationAutocomplete;
