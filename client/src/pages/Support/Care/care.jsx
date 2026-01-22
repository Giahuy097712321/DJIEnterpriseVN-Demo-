import React from "react";
import "./care.css";

const Care = () => {
  return (
    <div className="care-page">
      {/* ===== HERO ===== */}
      <section className="care-hero">
        <div className="care-hero-inner">
          <div>
            <h1>DJI Care Enterprise</h1>
            <p>Comprehensive Fleet Protection</p>
          </div>

          <img
            src="https://tse1.mm.bing.net/th/id/OIP.tzejGTG1jbMUModzxSmjwwHaE8?rs=1&pid=ImgDetMain&o=7&rm=3"
            alt="DJI Care"
          />
        </div>
      </section>

      {/* ===== WHY CARE ===== */}
      <section className="care-container">
        <h2 className="section-title">
          Why DJI Care Enterprise
        </h2>

        <div className="care-grid">
          <div className="care-card">
            <h3>Accidental Damage Protection</h3>
            <p>
              Covers damage caused by drops, collisions, and water exposure.
            </p>
          </div>

          <div className="care-card">
            <h3>Rapid Replacement</h3>
            <p>
              Get your replacement aircraft quickly to minimize downtime.
            </p>
          </div>

          <div className="care-card">
            <h3>Official DJI Service</h3>
            <p>
              Repairs and replacements performed by DJI-authorized technicians.
            </p>
          </div>
        </div>
      </section>

      {/* ===== PLANS ===== */}
      <section className="care-container gray">
        <h2 className="section-title">
          Protection Plans
        </h2>

        <div className="care-grid">
          <div className="care-plan">
            <h3>Basic Plan</h3>
            <ul>
              <li>✔ Accidental Damage Coverage</li>
              <li>✔ Low Replacement Cost</li>
              <li>✔ Official DJI Support</li>
            </ul>
            <a href="#">Learn More &gt;</a>
          </div>

          <div className="care-plan highlight">
            <h3>Plus Plan</h3>
            <ul>
              <li>✔ Unlimited Repairs</li>
              <li>✔ Free Replacement Quota</li>
              <li>✔ Priority Service</li>
            </ul>
            <a href="#">Learn More &gt;</a>
          </div>
        </div>
      </section>

      {/* ===== HOW IT WORKS ===== */}
      <section className="care-container">
        <h2 className="section-title">
          How It Works
        </h2>

        <div className="care-steps">
          <div className="care-step">
            <span>1</span>
            <p>Purchase DJI Care Enterprise</p>
          </div>
          <div className="care-step">
            <span>2</span>
            <p>Bind your aircraft</p>
          </div>
          <div className="care-step">
            <span>3</span>
            <p>Request repair or replacement</p>
          </div>
        </div>
      </section>

      {/* ===== CTA ===== */}
      <section className="care-cta">
        <h2>Protect Your Fleet Today</h2>
        <p>Reduce downtime and maximize operational efficiency</p>
        <a href="#">Buy DJI Care Enterprise</a>
      </section>
    </div>
  );
};

export default Care;
