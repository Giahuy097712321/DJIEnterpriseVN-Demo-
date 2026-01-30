import React from "react";
import "./newDetail.css";

const NewsDetail = () => {
  return (
    <div className="news-detail">

      {/* HERO */}
      <section className="news-hero">
        <img
          src="https://www1.djicdn.com/dps/6eacdacdc3d11c36f6fcdb5c74555671.jpg"
          alt="Latest Updates"
        />
        <div className="news-hero-overlay">
          <span className="news-tag">NEWS</span>
          <h1>LATEST UPDATES</h1>
        </div>
      </section>

      {/* CONTENT */}
      <section className="news-content container">

        <h2 className="news-title">
          ZENMUSE L3 LAUNCHES AS DJI’S FIRST LONG-RANGE, HIGH-ACCURACY AERIAL LiDAR SYSTEM
        </h2>

        <p className="news-text">
          Next-generation Zenmuse L3 brings long-range LiDAR and a 4/3 CMOS RGB mapping
          camera, enabling users to elevate aerial geospatial operations requiring higher
          accuracy and efficiency.
        </p>

        <p className="news-text">
          Powered by DJI’s enterprise drone platforms, Zenmuse L3 delivers powerful
          performance across surveying, mapping, electricity inspection, forestry, and
          infrastructure applications.
        </p>

        <div className="news-image">
          <img
            src="https://www-cdn.djiits.com/cms/uploads/f8632f3c36430ac7de84c2e84ebe4629.png"
            alt="Zenmuse L3"
          />
        </div>

        <h3 className="news-subtitle">
          High-Accuracy LiDAR and Proprietary RGB Mapping Camera System
        </h3>

        <p className="news-text">
          Zenmuse L3 LiDAR system achieves a detection range of up to 300 meters and supports
          up to 5 returns, enabling accurate terrain modeling even in complex environments.
        </p>

        <div className="news-image">
          <img
            src="https://www-cdn.djiits.com/cms/uploads/0c7f5c30fa917a3bcac77ce26dcb6238.png"
            alt="Drone in mountain"
          />
        </div>

        <p className="news-text">
          The system integrates seamlessly with DJI enterprise drones, delivering
          high-efficiency data acquisition and consistent output quality.
        </p>

        <div className="news-image">
          <img
            src="https://www-cdn.djiits.com/cms/uploads/a2541e1d8a10ac2512548c1e1ce7b345.png"
            alt="LiDAR point cloud"
          />
        </div>

        <h3 className="news-subtitle">
          High Pulse Rate and Multiple Returns for Superior Penetration Capability
        </h3>

        <p className="news-text">
          With a high pulse repetition rate, Zenmuse L3 effectively penetrates dense
          vegetation and captures detailed ground data, significantly improving accuracy
          for forestry and powerline inspection missions.
        </p>

        <div className="news-image">
          <img
            src="https://www-cdn.djiits.com/cms/uploads/6785cf2f9b84973ea6812d184343f0d1.png"
            alt="Exploded view"
          />
        </div>

        <h3 className="news-subtitle">
          Seamless End-to-End Solution
        </h3>

        <div className="news-image">
          <img
            src="https://www-cdn.djiits.com/cms/uploads/f9b6dbd8b3a617f38f692a9a265dd6ee.png"
            alt="DJI Ecosystem"
          />
        </div>

        <p className="news-text">
          Zenmuse L3 integrates seamlessly with DJI Pilot 2, DJI Terra, and FlightHub 2,
          providing a complete workflow from data acquisition to processing and application.
        </p>

        <p className="news-text">
          Availability: Zenmuse L3 is available for purchase through authorized DJI
          Enterprise dealers.
        </p>

      </section>

      {/* OTHER NEWS */}
      <section className="other-news container">
        <h3>OTHER NEWS</h3>

        <div className="other-news-list">
          <a href="#" className="other-news-item">
            <img
              src="https://www-cdn.djiits.com/cms/uploads/d963bc4bef8183fb533a9b76b896ac40@630*310.jpg"
              alt=""
            />
            <p>DJI Matrice 350 RTK Supports New Payloads</p>
          </a>

          <a href="#" className="other-news-item">
            <img
              src="https://www-cdn.djiits.com/cms/uploads/6737bdc3b1e98e1b7ef3e05fee3eb6ca@630*310.jpg"
              alt=""
            />
            <p>DJI Dock 2 Delivers Drone-in-a-Box for 24/7 Operations</p>
          </a>
        </div>
      </section>

    </div>
  );
};

export default NewsDetail;
