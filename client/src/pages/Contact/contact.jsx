import "./contact.css";
import { useLanguage } from "../../context/LanguageContext";
import { contactText } from "../../locales/contact";

const Contact = () => {
  const { lang } = useLanguage();
  // 2. Lấy đúng bộ text
  const t = contactText[lang];
  return (
    <div className="contact-page">
      <div className="contact-container">

        {/* LEFT FORM */}
        <div className="contact-form">
          <h1>{t.tilte}</h1>
          <p className="desc">
            {t.description}
          </p>

          <hr />

          <div className="form-group">
            <label>{t.needHelp}: *</label>
            <div className="checkbox-group">
              <label className="checkbox-item">
                <input type="checkbox" />
                <span>{t.consulting}</span>
              </label>

              <label className="checkbox-item">
                <input type="checkbox" />
                <span>{t.priceInquiry}</span>
              </label>

              <label className="checkbox-item">
                <input type="checkbox" />
                <span>{t.projectCooperation}</span>
              </label>

              <label className="checkbox-item">
                <input type="checkbox" />
                <span>{t.requestDemo}</span>
              </label>

              <label className="checkbox-item">
                <input type="checkbox" />
                <span>{t.other}</span>
              </label>
            </div>
          </div>

          <div className="form-group">
            <label>{t.yourMessage}</label>
            <textarea />
          </div>

          <div className="form-row">
            <div className="form-group">
              <label>{t.name} *</label>
              <input type="text" />
            </div>
            <div className="form-group">
              <label>{t.email} *</label>
              <input type="email" />
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label>{t.industry} *</label>
              <select>
                <option>{t.industry} *</option>
              </select>
            </div>
            <div className="form-group">
              <label>{t.company} *</label>
              <input type="text" />
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label>{t.continent} *</label>
              <select>
                <option>North America</option>
              </select>
            </div>
            <div className="form-group">
              <label>{t.country} *</label>
              <select>
                <option>{t.country} *</option>
              </select>
            </div>
          </div>

          <div className="form-group checkbox-policy">
            <input type="checkbox" id="policy" />
            <label htmlFor="policy">
              {t.agreeText}{" "}
              <a href="#">{t.privacyPolicy}</a>{" "}
              & {" "}
              <a href="#">{t.termsOfUse}</a>.
            </label>
          </div>

          <button className="submit-btn">{t.submit}</button>
        </div>



        {/* RIGHT SIDEBAR */}
        <div className="contact-sidebar">
          <div className="sidebar-box">
            <h3>{t.becomeDealer}</h3>
            <a href="#">{t.applyNow} ↗</a>
          </div>

          <div className="sidebar-box">
            <h3>{t.afterSalesSupport}</h3>
            <a href="#">{t.onlineSupport} ↗</a>
          </div>

          <div className="sidebar-box">
            <h3>{t.becomeDeveloper}</h3>
            <a href="#">{t.visitDeveloper} ↗</a>
          </div>

          <div className="sidebar-box">
            <h3>{t.learnMoreProducts}</h3>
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
