import "./contact.css";

const Contact = () => {
  return (
    <div className="contact-page">
      <div className="contact-container">

        {/* LEFT FORM */}
        <div className="contact-form">
          <h1>Contact Us</h1>
          <p className="desc">
            Fill the form below to get in touch with one of our drone program experts.
          </p>

          <hr />

          <div className="form-group">
            <label>I need help with: *</label>
            <div className="checkbox-group">
              <label className="checkbox-item">
                <input type="checkbox" />
                <span>Products and Solutions Consulting</span>
              </label>

              <label className="checkbox-item">
                <input type="checkbox" />
                <span>Price inquiry</span>
              </label>

              <label className="checkbox-item">
                <input type="checkbox" />
                <span>Project Cooperation</span>
              </label>

              <label className="checkbox-item">
                <input type="checkbox" />
                <span>Request a demo</span>
              </label>

              <label className="checkbox-item">
                <input type="checkbox" />
                <span>Other</span>
              </label>
            </div>

          </div>

          <div className="form-group">
            <label>Your Message</label>
            <textarea />
          </div>

          <div className="form-row">
            <div className="form-group">
              <label>Name *</label>
              <input type="text" />
            </div>
            <div className="form-group">
              <label>Email *</label>
              <input type="email" />
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label>Industry *</label>
              <select>
                <option>Industry *</option>
              </select>
            </div>
            <div className="form-group">
              <label>Company *</label>
              <input type="text" />
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label>Continent *</label>
              <select>
                <option>North America</option>
              </select>
            </div>
            <div className="form-group">
              <label>Country/Region *</label>
              <select>
                <option>Country/Region *</option>
              </select>
            </div>
          </div>

          <div className="form-group checkbox-policy">
            <input type="checkbox" id="policy" />
            <label htmlFor="policy">
              I agree to the <a href="#">DJI Privacy Policy</a> and the <a href="#">Terms of Use</a>.
            </label>
          </div>


          <button className="submit-btn">Submit</button>
        </div>



        {/* RIGHT SIDEBAR */}
        <div className="contact-sidebar">
          <div className="sidebar-box">
            <h3>Become an Enterprise Dealer</h3>
            <a href="#">Apply Now ↗</a>
          </div>

          <div className="sidebar-box">
            <h3>After-sales Support</h3>
            <a href="#">Online Support ↗</a>
          </div>

          <div className="sidebar-box">
            <h3>Become a Developer</h3>
            <a href="#">Visit DJI Developer ↗</a>
          </div>

          <div className="sidebar-box">
            <h3>Learn More About New Products</h3>
            <ul>
              <li><a href="#">DJI Matrice 4 Series ↗</a></li>
              <li><a href="#">DJI Matrice 400 ↗</a></li>
              <li><a href="#">DJI Dock 3 ↗</a></li>
              <li><a href="#">DJI Terra ↗</a></li>
              <li><a href="#">DJI FlightHub 2 ↗</a></li>
            </ul>
          </div>
        </div>

      </div>
    </div>
  );
};

export default Contact;
