import React, { useState } from "react";
import ReCAPTCHA from "react-google-recaptcha";
import PhoneInput from "react-phone-input-2";
import 'react-phone-input-2/lib/style.css';
import axios from "axios";
import "./Apply.css";

const Apply = () => {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    address: "",
    driving_license: "",
    vehicle_number: "",
  });

  const [captchaValue, setCaptchaValue] = useState(null);
  const [errors, setErrors] = useState({});
  const [submitted, setSubmitted] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handlePhoneChange = (value) => {
    setFormData((prev) => ({ ...prev, phone: value }));
  };

  const validate = () => {
    const newErrors = {};
    if (!formData.name.trim()) newErrors.name = "Name is required";
    if (!formData.email.trim()) newErrors.email = "Email is required";
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email))
      newErrors.email = "Invalid email format";

    if (!formData.phone.trim()) newErrors.phone = "Phone number is required";
    else if (!/^\d{10,15}$/.test(formData.phone.replace(/[^0-9]/g, "")))
      newErrors.phone = "Enter a valid phone number";

    if (!formData.address.trim()) newErrors.address = "Address is required";
    if (!formData.driving_license.trim()) newErrors.driving_license = "License number is required";

    if (!captchaValue) newErrors.captcha = "Please verify you are human";
    return newErrors;
  };

  const handleCaptcha = (value) => {
    setCaptchaValue(value);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const validationErrors = validate();
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      setSubmitted(false);
    } else {
      setErrors({});
      console.log("Submitting application with payload:", formData);
      try {
        const response = await axios.post("http://localhost:5000/api/auth/apply", formData);
        console.log("Form submitted:", response.data);
        setSubmitted(true);
        // Reset form
        setFormData({
          name: "",
          email: "",
          phone: "",
          address: "",
          driving_license: "",
          vehicle_number: "",
        });
        setCaptchaValue(null);
      } catch (error) {
        console.error("Error submitting form:", error);
        setErrors({ 
          submit: error.response?.data?.message || "Failed to submit application. Please try again." 
        });
      }
    }
  };

  return (
    <div className="apply-container">
      <div className="apply-card">
        <h2>Apply</h2>
        <form onSubmit={handleSubmit}>
          <input
            type="text"
            placeholder="Full Name"
            name="name"
            value={formData.name}
            onChange={handleChange}
          />
          {errors.name && <span className="error">{errors.name}</span>}

          <input
            type="email"
            placeholder="Email Address"
            name="email"
            value={formData.email}
            onChange={handleChange}
          />
          {errors.email && <span className="error">{errors.email}</span>}

          <PhoneInput
            country={'in'}
            value={formData.phone}
            onChange={handlePhoneChange}
            inputProps={{
              name: 'phone',
              required: true,
              autoFocus: false
            }}
          />
          {errors.phone && <span className="error">{errors.phone}</span>}

          <textarea
            placeholder="Full Address"
            name="address"
            rows="3"
            value={formData.address}
            onChange={handleChange}
          ></textarea>
          {errors.address && <span className="error">{errors.address}</span>}

          <input
            type="text"
            placeholder="Driving License Number"
            name="driving_license"
            value={formData.driving_license}
            onChange={handleChange}
          />
          {errors.driving_license && <span className="error">{errors.driving_license}</span>}

          <input
            type="text"
            placeholder="Vehicle Number (optional)"
            name="vehicle_number"
            value={formData.vehicle_number}
            onChange={handleChange}
          />

          <div className="captcha-wrapper">
            <ReCAPTCHA
              sitekey="6LfFUSgrAAAAANE8_S-B_xABkj6TzQ1iwCniLZFt"
              onChange={handleCaptcha}
            />
            {errors.captcha && <span className="error">{errors.captcha}</span>}
          </div>

          <button type="submit">Submit Application</button>
          {submitted && (
            <p className="success-msg">Application submitted successfully!</p>
          )}
          {errors.submit && <span className="error">{errors.submit}</span>}
        </form>
      </div>
    </div>
  );
};

export default Apply;
