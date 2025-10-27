import React, { useState } from "react";
import PhoneInput from "react-phone-input-2";
import ReCAPTCHA from "react-google-recaptcha";
import axios from "axios";
import "react-phone-input-2/lib/style.css";
import "./Contact.css";

const Contact = () => {
  const [formData, setFormData] = useState({
    name: "",
    phone: "",
    email: "",
    message: "",
  });

  const [captchaValue, setCaptchaValue] = useState(null);
  const [errors, setErrors] = useState({});
  const [submitted, setSubmitted] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    console.log(`Field changed: ${name}, Value: ${value}`); // Debug log
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handlePhoneChange = (value) => {
    setFormData((prev) => ({ ...prev, phone: value }));
  };

  const handleCaptcha = (value) => {
    setCaptchaValue(value);
  };

  const validate = () => {
    const newErrors = {};
    if (!formData.name.trim()) newErrors.name = "Name is required";
    if (!formData.phone.trim()) newErrors.phone = "Phone is required";
    else if (!/^\d{10,15}$/.test(formData.phone.replace(/[^0-9]/g, "")))
      newErrors.phone = "Enter a valid phone number";
    if (!formData.email.trim()) newErrors.email = "Email is required";
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email))
      newErrors.email = "Invalid email format";
    if (!formData.message.trim()) newErrors.message = "Message is required";
    if (!captchaValue) newErrors.captcha = "Please verify you are human";
    return newErrors;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const validationErrors = validate();
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      setSubmitted(false);
    } else {
      setErrors({});
      try {
        const response = await axios.post("http://localhost:5000/api/contact", formData);
        console.log("Contact form submitted:", response.data);
        alert("Thank you for contacting us!");
        setSubmitted(true);
        setFormData({
          name: "",
          phone: "",
          email: "",
          message: "",
        });
        setCaptchaValue(null);
      } catch (error) {
        console.error("Error submitting contact form:", error);
        alert("Failed to submit the form. Please try again.");
      }
    }
  };

  return (
    <div className="contact-container">
      <div className="contact-card">
        <h2>Contact Us</h2>
        <form onSubmit={handleSubmit}>
          <input
            type="text"
            placeholder="Full Name"
            name="name"
            value={formData.name}
            onChange={handleChange}
          />
          {errors.name && <span className="error">{errors.name}</span>}

          <PhoneInput
            country={"in"}
            value={formData.phone}
            onChange={handlePhoneChange}
            inputProps={{
              name: "phone",
              required: true,
              autoFocus: false,
            }}
          />
          {errors.phone && <span className="error">{errors.phone}</span>}

          <input
            type="email"
            placeholder="Email Address"
            name="email"
            value={formData.email}
            onChange={handleChange}
          />
          {errors.email && <span className="error">{errors.email}</span>}

          <textarea
            placeholder="Your Message"
            name="message"
            rows="5"
            value={formData.message}
            onChange={handleChange}
          ></textarea>
          {errors.message && <span className="error">{errors.message}</span>}

          <ReCAPTCHA
            sitekey="6LfFUSgrAAAAANE8_S-B_xABkj6TzQ1iwCniLZFt"
            onChange={handleCaptcha}
          />
          {errors.captcha && <span className="error">{errors.captcha}</span>}

          <button type="submit">Send Message</button>
        </form>
        {submitted && <p className="success">Message sent successfully!</p>}
      </div>
    </div>
  );
};

export default Contact;

