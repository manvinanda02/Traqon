// import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import React from 'react';
import './HomePage.css';
import { useNavigate } from 'react-router-dom'; // Add this import


function HomePage() {
  const navigate = useNavigate(); // Add this line

  return (
      <div className="container">

        {/* Hero Section */}
        <section className="hero" id="home">
          <div className="hero-text">
            <h1>Track Your Fleet in<br />Real-Time with Ease!</h1>
            <hr className="hero-line" />
            <p>
              Enhance efficiency, monitor vehicles, and manage <span className="highlight">FASTag</span><br /> transactions
              seamlessly with our smart Logistics Vehicle <br />Tracking System.
            </p>
            <button className="cta-btn1" onClick={() => navigate('/contact')}>Get in touch ➤</button>
          </div>
          <div className="hero-img">
            <img src="/img/hero1.png" alt="Vehicle Tracking" />
          </div>
        </section>

        {/* About Us */}
        <section className="about">
          <h2>About Us</h2>
          <p>
            We specialize in advanced fleet management solutions, integrating GPS tracking, FASTag transaction monitoring, SIM based tracking, and AI-powered route optimization. Our platform is designed to help logistics companies, fleet managers, and transport businesses enhance efficiency, security, and cost-effectiveness, ensuring seamless operations with real-time insights and intelligent automation.We specialize in advanced fleet management solutions, integrating GPS tracking, FASTag transaction monitoring, and AI-powered route optimization. Our platform is designed to help logistics companies, fleet managers, and transport businesses enhance efficiency, security, and cost-effectiveness, ensuring seamless operations with real-time insights and intelligent automation. </p>
        </section>

        {/* Mission */}
        <section className="mission">
          <h2>Our Mission</h2>
          <div className="mission-content">
            <img src="/img/mission.avif" alt="Mission" />
            <div className="mission-tags">
              <div>Real-time Tracking</div>
              <div>Automated Toll Management</div>
              <div>Cost Reduction</div>
              <div>Enhanced Security</div>
              <div>Seamless Integration</div>
              <div>Enhanced Transportation Workflow</div>
            </div>
          </div>
        </section>

        {/* Services */}
        <section className="services">
          <h2>Our Services</h2>

          <div className="services-grid">
            {/* Left Services */}
            <div className="services-left">
              <div className="service-item">
                <h4>Real-Time GPS Tracking</h4>
                <p>Monitor fleet movements with live<br /> location updates.</p>
              </div>
              <div className="service-item">
                <h4>Automated Toll Management</h4>
                <p>Efficiently track and manage FASTag <br />transactions.</p>
              </div>
            </div>

            {/* Center Image */}
            <div className="services-center">
              <img src="/img/services.png" alt="Services" />
            </div>

            {/* Right Services */}
            <div className="services-right">
              <div className="service-item">
                <h4>Scalable Cloud Architecture</h4>
                <p>Seamlessly manage multiple fleets with <br />high efficiency.</p>
              </div>
              <div className="service-item">
                <h4>Secure Role-Based Access<br /> Control</h4>
                <p>Ensure data security for administrators and <br />drivers.</p>
              </div>
            </div>
          </div>

          {/* Bottom Center Service */}
          <div className="services-bottom">
            <div className="service-item">
              <h4>AI-Powered Route Optimization</h4>
              <p>Minimize fuel consumption and reduce delivery<br /> delays.</p>
            </div>
          </div>
        </section>


        {/* Call To Action */}
        <section className="cta-section">
          <div className="cta-text">Take the first step toward hassle-free logistics</div>
          <button
    className="cta-btn"
    onClick={() => navigate('/contact')}
  >
    Connect <span className="cta-icon">➔</span>
  </button>
        </section>


        {/* Highlights Section */}
        <section className="why-choose-us">
          <div className="why-choose-container">
            <div className="why-choose-img">
              <img src="/img/hero2.png" alt="Logistics Illustration" />
            </div>
            <div className="why-choose-content">
              <h5>Why Choose Us</h5>
              <h2>Highlights of Our Story</h2>
              <ul>
                <li> <i className="fas fa-check-circle icon-green"></i>  Backed by industry experts and trusted by leading logistics businesses.</li>
                <li> <i className="fas fa-check-circle icon-green"></i>  Proven track record of enhancing operational efficiency and cost savings.</li>
                <li> <i className="fas fa-check-circle icon-green"></i>  Successfully incubated and supported by leading accelerators and innovation platforms.</li>
                <li> <i className="fas fa-check-circle icon-green"></i>  Committed to delivering scalable, AI-driven logistics solutions.</li>
                <li> <i className="fas fa-check-circle icon-green"></i>  Recognized by industry leaders for transforming freight and fleet management through innovative solutions.</li>
              </ul>
            </div>
          </div>
        </section>

      </div>
  );
}

export default HomePage;
