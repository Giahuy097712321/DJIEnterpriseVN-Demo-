import React from "react";
import { TbFileSearch } from "react-icons/tb";
import { FaRegUserCircle } from "react-icons/fa";
import { AiOutlineThunderbolt } from "react-icons/ai";
import { HiOutlineMagnifyingGlass } from "react-icons/hi2";
import { LuTextSearch } from "react-icons/lu";
import { TbDatabaseSearch } from "react-icons/tb";
import { HiOutlineWrenchScrewdriver } from "react-icons/hi2";

import { TfiHeadphoneAlt } from "react-icons/tfi";

import "./serviceRequest.css";

const ServiceRequest = () => {
  return (
    <div className="service-page">
      {/* ===== HERO ===== */}
      <section className="service-hero">
        <div className="service-hero-inner">
          <div>
            <h1>Service Request and Inquiry</h1>
            <p>Start your service journey</p>
          </div>

          <img
            src="https://tse1.mm.bing.net/th/id/OIP.tzejGTG1jbMUModzxSmjwwHaE8?rs=1&pid=ImgDetMain&o=7&rm=3"
            alt="Service Drone"
          />
        </div>
      </section>

      {/* ===== PROGRESS INQUIRY ===== */}
      <section className="service-container">
        <h2 className="section-title">
          Progress Inquiry
        </h2>

        <div className="progress-grid">
          <div className="progress-card">
            <TbFileSearch />
            <h3>Service Progress</h3>
            <p>Track service progress and details</p>
            <a href="#">Inquire Now &gt;</a>
          </div>

          <div className="progress-card">
            <FaRegUserCircle />
            <h3>My Service Portal</h3>
            <p>One-click to inquire past service cases</p>
            <a href="#">Inquire Now &gt;</a>
          </div>
        </div>
      </section>

      {/* ===== MORE INFO ===== */}
      <section className="service-container">
        <h2 className="section-title">
          More Info Inquiry
        </h2>

        <div className="more-info-grid">
          <div className="info-card">
            <HiOutlineMagnifyingGlass />
            <h4>Device Info</h4>
            <p>Check your device information and service history</p>
            <a href="#">Inquire Now &gt;</a>
          </div>

          <div className="info-card">
            <LuTextSearch />
            <h4>After-Sales Service Policies</h4>
            <p>Quick review of official DJI after-sales policies</p>
            <a href="#">Inquire Now &gt;</a>
          </div>

          <div className="info-card">
            <TbDatabaseSearch />
            <h4>Accessory Price</h4>
            <p>Check prices and service fees for accessories</p>
            <a href="#">Inquire Now &gt;</a>
          </div>

          <div className="info-card">
            <HiOutlineWrenchScrewdriver />
            <h4>Authorized Service Center</h4>
            <p>Search for the nearest ASC</p>
            <a href="#">Inquire Now &gt;</a>
          </div>
        </div>
      </section>

      {/* ===== CONTACT ===== */}
      <section className="service-container">
        <h2 className="section-title">
          Contact Us
        </h2>

        <div className="contact-section">
          <div className="contact-left">
            <TfiHeadphoneAlt />
            <h3>Online Customer Service</h3>
            <p>24-Hour Service</p>
            <a href="#">Contact Online Customer Service &gt;</a>
          </div>

          <div className="contact-right">
            <img
              src="https://tse1.mm.bing.net/th/id/OIP.tzejGTG1jbMUModzxSmjwwHaE8?rs=1&pid=ImgDetMain&o=7&rm=3"
              alt="Support Team"
            />
          </div>
        </div>
      </section>

      {/* ===== COMMUNITY ===== */}
      <section className="service-container">
        <div className="community">
          <h3>DJI Community</h3>
          <p>
            Connect with DJI enthusiasts to explore various product experiences
          </p>
          <a href="#">Join DJI Community &gt;</a>
        </div>
      </section>
    </div>
  );
};

export default ServiceRequest;
