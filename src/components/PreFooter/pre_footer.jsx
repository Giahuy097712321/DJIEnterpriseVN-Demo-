import React from 'react';
import './pre_footer.css';

const PreFooter = () => {
  return (
    <section className="prefooter-section">
      <div className="prefooter-container">
        
        {/* --- KHU VỰC LIÊN KẾT (BÊN TRÁI) --- */}
        <div className="prefooter-links-area">
          
          {/* Cột 1 - Hàng 1 */}
          <div className="pf-item">
            <h3>Contact Us</h3>
            <a href="#" className="pf-link">
              Learn More 
              <svg className="pf-arrow" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
              </svg>
            </a>
          </div>

          {/* Cột 2 - Hàng 1 */}
          <div className="pf-item">
            <h3>DJI Store</h3>
            <a href="#" className="pf-link">
              Learn More
              <svg className="pf-arrow" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
              </svg>
            </a>
          </div>

          {/* Cột 1 - Hàng 2 */}
          <div className="pf-item">
            <h3>Find a Dealer</h3>
            <a href="#" className="pf-link">
              Learn More
              <svg className="pf-arrow" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
              </svg>
            </a>
          </div>

          {/* Cột 2 - Hàng 2 */}
          <div className="pf-item">
            <h3>Become a Dealer</h3>
            <a href="#" className="pf-link">
              Learn More
              <svg className="pf-arrow" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
              </svg>
            </a>
          </div>

          {/* Cột 1 - Hàng 3 */}
          <div className="pf-item">
            <h3>Get Support</h3>
            <a href="#" className="pf-link">
              Learn More
              <svg className="pf-arrow" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
              </svg>
            </a>
          </div>

        </div>

        {/* --- KHU VỰC NEWSLETTER (BÊN PHẢI) --- */}
        <div className="prefooter-newsletter">
          <h3>Subscribe to Our Newsletter</h3>
          <p className="pf-desc">
            Stay up-to-date on the latest news and information about how drones are impacting the global economy.
          </p>
          
          <form className="pf-form" onSubmit={(e) => e.preventDefault()}>
            <input 
              type="email" 
              placeholder="Your email address" 
              className="pf-input" 
              required
            />
            <button type="submit" className="pf-btn">
              Subscribe
            </button>
          </form>
        </div>

      </div>
    </section>
  );
};

export default PreFooter;