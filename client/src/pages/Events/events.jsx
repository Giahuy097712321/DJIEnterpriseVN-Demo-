import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useLanguage } from "../../context/LanguageContext";
import { eventsText } from "../../locales/events";
import {
  IoCalendarOutline,
  IoLocationOutline,
  IoStorefrontOutline,
  IoBusinessOutline,
  IoGlobeOutline
} from "react-icons/io5";

import "./events.css";

const API_URL = import.meta.env.VITE_API_URL;

export default function Events() {
  const { lang } = useLanguage();
  const t = eventsText[lang];

  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedSort, setSelectedSort] = useState("upcoming");
  const [selectedEventType, setSelectedEventType] = useState("");
  const [selectedIndustry, setSelectedIndustry] = useState("");
  const [selectedRegion, setSelectedRegion] = useState("");
  const [selectedLanguage, setSelectedLanguage] = useState("");
  const [selectedOrganizer, setSelectedOrganizer] = useState("");
  const [displayCount, setDisplayCount] = useState(6);

  // Filter options with both display text and API values
  const eventTypeOptions = [
    { label: t.eventTypeInPerson, value: "In-Person" },
    { label: t.eventTypeVirtual, value: "Virtual" },
    { label: t.eventTypeHybrid, value: "Hybrid" },
  ];

  const industryOptions = [
    { label: t.industryAEC, value: "AEC and Surveying" },
    { label: t.industryEnergy, value: "Energy" },
    { label: t.industryGeneral, value: "General / Product-Focused" },
    { label: t.industryPolicy, value: "Policy" },
    { label: t.industryProductFocus, value: "Product-Focus" },
    { label: t.industryPublicSafety, value: "Public Safety" },
  ];

  const regionOptions = [
    { label: t.regionAsiaPacific, value: "Asia Pacific" },
    { label: t.regionEurope, value: "Europe" },
    { label: t.regionMiddleEast, value: "Middle East" },
  ];

  const languageOptions = [
    { label: t.langEnglish, value: "English" },
    { label: t.langSpanish, value: "Spanish" },
    { label: t.langGerman, value: "German" },
    { label: t.langItalian, value: "Italian" },
  ];

  const organizerOptions = [
    { label: t.organizerDJI, value: "dji" },
    { label: t.organizerPartner, value: "partner" },
  ];

  // Fetch events data
  useEffect(() => {
    const fetchEvents = async () => {
      try {
        let url = `${API_URL}/api/events?limit=100&sort=${selectedSort}&lang=${lang}`;
        if (selectedEventType) {
          url += `&eventType=${selectedEventType}`;
        }
        if (selectedIndustry) {
          url += `&industry=${selectedIndustry}`;
        }
        if (selectedRegion) {
          url += `&region=${selectedRegion}`;
        }

        const response = await fetch(url);
        const data = await response.json();

        if (data.success) {
          setEvents(data.data || []);
          setDisplayCount(6);
        } else {
          setEvents([]);
        }
      } catch (error) {
        console.error("Error fetching events:", error);
        setEvents([]);
      } finally {
        setLoading(false);
      }
    };

    setLoading(true);
    fetchEvents();
  }, [selectedSort, selectedEventType, selectedIndustry, selectedRegion, selectedLanguage, selectedOrganizer, lang]);

  const displayedEvents = events.slice(0, displayCount);

  const handleLoadMore = () => {
    setDisplayCount(displayCount + 6);
  };

  const formatDate = (dateString) => {
    const options = { year: "numeric", month: "short", day: "numeric" };
    return new Date(dateString).toLocaleDateString(
      lang === "en" ? "en-US" : "vi-VN",
      options
    );
  };

  return (
    <div className="events">

      {/* HERO */}
      <div className="events-hero">
        <img
          src="https://enterprise-insights.dji.com/hubfs/%E6%9C%BA%E5%9C%BA+%E9%A3%9E%E6%9C%BAbanner.%E5%9B%BEjpg.jpg"
          alt="Events banner"
          className="events-hero-bg"
        />

        {/* NAV nằm trong banner */}
        <div className="events-top-nav">
          <Link to="/blog">Blog</Link>
          <Link to="/user-stories">User Stories</Link>
          <Link to="/learning-center">Learning Center</Link>
        </div>

        <div className="events-hero-content">
          <h1>
            <span className="events-title-text">{t.title}</span>
          </h1>
          <p className="events-hero-subtitle">{t.subtitle}</p>
        </div>
      </div>




      {/* BODY */}
      <div className="events-body">
        {/* SIDEBAR - FILTERS */}
        <aside className="events-sidebar">
          <div className="filters">
            {/* EVENT TYPE */}
            <div className="filter-group">
              <h3 className="filter-title">{t.filterEventType}</h3>
              <div className="filter-options">
                {eventTypeOptions.map((option) => (
                  <label key={option.value} className="filter-checkbox">
                    <input
                      type="checkbox"
                      checked={selectedEventType === option.value}
                      onChange={(e) =>
                        setSelectedEventType(e.target.checked ? option.value : "")
                      }
                    />
                    <span>{option.label}</span>
                  </label>
                ))}
              </div>
            </div>

            {/* INDUSTRY */}
            <div className="filter-group">
              <h3 className="filter-title">{t.filterIndustry}</h3>
              <div className="filter-options">
                {industryOptions.map((option) => (
                  <label key={option.value} className="filter-checkbox">
                    <input
                      type="checkbox"
                      checked={selectedIndustry === option.value}
                      onChange={(e) =>
                        setSelectedIndustry(e.target.checked ? option.value : "")
                      }
                    />
                    <span>{option.label}</span>
                  </label>
                ))}
              </div>
            </div>

            {/* REGION */}
            <div className="filter-group">
              <h3 className="filter-title">{t.filterRegion}</h3>
              <div className="filter-options">
                {regionOptions.map((option) => (
                  <label key={option.value} className="filter-checkbox">
                    <input
                      type="checkbox"
                      checked={selectedRegion === option.value}
                      onChange={(e) =>
                        setSelectedRegion(e.target.checked ? option.value : "")
                      }
                    />
                    <span>{option.label}</span>
                  </label>
                ))}
              </div>
            </div>

            {/* LANGUAGE */}
            <div className="filter-group">
              <h3 className="filter-title">{t.filterLanguage}</h3>
              <div className="filter-options">
                {languageOptions.map((option) => (
                  <label key={option.value} className="filter-checkbox">
                    <input
                      type="checkbox"
                      checked={selectedLanguage === option.value}
                      onChange={(e) =>
                        setSelectedLanguage(e.target.checked ? option.value : "")
                      }
                    />
                    <span>{option.label}</span>
                  </label>
                ))}
              </div>
            </div>

            {/* ORGANIZER */}
            <div className="filter-group">
              <h3 className="filter-title">{t.filterOrganizer}</h3>
              <div className="filter-options">
                {organizerOptions.map((option) => (
                  <label key={option.value} className="filter-checkbox">
                    <input
                      type="checkbox"
                      checked={selectedOrganizer === option.value}
                      onChange={(e) =>
                        setSelectedOrganizer(e.target.checked ? option.value : "")
                      }
                    />
                    <span>{option.label}</span>
                  </label>
                ))}
              </div>
            </div>
          </div>
        </aside>

        {/* MAIN CONTENT */}
        <main className="events-main">
          {/* TABS */}
          <div className="events-tabs">
            <button
              className={`tab ${selectedSort === "upcoming" ? "active" : ""}`}
              onClick={() => setSelectedSort("upcoming")}
            >
              {t.tabUpcoming}
            </button>
            <button
              className={`tab ${selectedSort === "past" ? "active" : ""}`}
              onClick={() => setSelectedSort("past")}
            >
              {t.tabPast}
            </button>
          </div>

          {/* EVENTS LIST */}
          <div className="events-list">
            {loading ? (
              <div className="loading">{t.loading}</div>
            ) : displayedEvents.length === 0 ? (
              <div className="no-events">{t.noEvents}</div>
            ) : (
              displayedEvents.map((event) => (
                <div key={event.id} className="event-card">
                  <div className="event-image-container">
                    <img
                      src={event.image || "/default-event.jpg"}
                      alt={event.title}
                      className="event-image"
                    />
                    {event.eventType && (
                      <span className="event-type-badge">
                        {event.eventType}
                      </span>
                    )}
                  </div>
                  <div className="event-content">
                    <h3 className="event-title">{event.title}</h3>
                    {event.description && (
                      <p className="event-description">{event.description}</p>
                    )}
                    <div className="event-meta">
                      {event.startDate && (
                        <div className="event-date">
                          <IoCalendarOutline className="meta-icon" />
                          {formatDate(event.startDate)}
                          {event.endDate && event.startDate !== event.endDate && (
                            <>
                              {" - "}
                              {formatDate(event.endDate)}
                            </>
                          )}
                        </div>
                      )}

                      {event.location && (
                        <div className="event-location">
                          <IoLocationOutline className="meta-icon" />
                          {event.location}
                        </div>
                      )}

                      {event.venue && (
                        <div className="event-venue">
                          <IoStorefrontOutline className="meta-icon" />
                          {event.venue}
                        </div>
                      )}

                      {event.industry && (
                        <div className="event-industry">
                          <IoBusinessOutline className="meta-icon" />
                          {event.industry}
                        </div>
                      )}

                      {event.region && (
                        <div className="event-region">
                          <IoGlobeOutline className="meta-icon" />
                          {event.region}
                        </div>
                      )}
                    </div>

                    <div className="event-actions">
                      {event.registrationUrl && (
                        <a
                          href={event.registrationUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="btn btn-primary"
                        >
                          {t.registerNow}
                        </a>
                      )}
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>

          {/* LOAD MORE BUTTON */}
          {!loading && displayedEvents.length < events.length && (
            <div className="events-load-more">
              <button onClick={handleLoadMore} className="btn btn-secondary">
                {t.loadMore}
              </button>
            </div>
          )}

          {/* SUGGEST AN EVENT FORM */}
          <div className="suggest-event-section">
            <h2>{t.noEventsInCity || "No events in your city?"}</h2>
            <p>{t.suggestEventText || "Submit the form below and we will connect you with our local partners for updates on events in your area."}</p>

            <form className="suggest-event-form">
              <div className="form-row">
                <div className="form-group">
                  <label>{t.firstName || "First name"} *</label>
                  <input type="text" placeholder="" required />
                  <small className="required-text">{t.pleaseComplete || "Please complete this required field."}</small>
                </div>
                <div className="form-group">
                  <label>{t.lastName || "Last name"} *</label>
                  <input type="text" placeholder="" required />
                  <small className="required-text">{t.pleaseComplete || "Please complete this required field."}</small>
                </div>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label>{t.email || "Email"} *</label>
                  <input type="email" placeholder="" required />
                  <small className="required-text">{t.pleaseComplete || "Please complete this required field."}</small>
                </div>
                <div className="form-group">
                  <label>{t.company || "Company/Organization Name"} *</label>
                  <input type="text" placeholder="" required />
                  <small className="required-text">{t.pleaseComplete || "Please complete this required field."}</small>
                </div>
              </div>

              <div className="form-row">
                <div className="form-group full-width">
                  <label>{t.country || "Country"} *</label>
                  <select required>
                    <option value="">{t.selectCountry || "Please Select"}</option>
                    <option>United States</option>
                    <option>Canada</option>
                    <option>China</option>
                    <option>Japan</option>
                    <option>Germany</option>
                    <option>UK</option>
                    <option>Australia</option>
                    <option>India</option>
                    <option>Brazil</option>
                  </select>
                  <small className="required-text">{t.pleaseComplete || "Please complete this required field."}</small>
                </div>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label>{t.stateRegion || "State/Region"} *</label>
                  <input type="text" placeholder="" required />
                  <small className="required-text">{t.pleaseComplete || "Please complete this required field."}</small>
                </div>
                <div className="form-group">
                  <label>{t.city || "City"} *</label>
                  <input type="text" placeholder="" required />
                  <small className="required-text">{t.pleaseComplete || "Please complete this required field."}</small>
                </div>
              </div>

              <div className="form-row">
                <div className="form-group full-width">
                  <p className="products-intro">{t.selectProducts || "Please select all DJI Enterprise Solutions of your interest"}</p>
                  <div className="products-checkbox-group">
                    <label className="checkbox-item">
                      <input type="checkbox" name="products" value="Matrice 300 RTK" />
                      Matrice 300 RTK
                    </label>
                    <label className="checkbox-item">
                      <input type="checkbox" name="products" value="Matrice 200/210" />
                      Matrice 200/210
                    </label>
                    <label className="checkbox-item">
                      <input type="checkbox" name="products" value="DJI Terra" />
                      DJI Terra
                    </label>
                    <label className="checkbox-item">
                      <input type="checkbox" name="products" value="Zenmuse L1" />
                      Zenmuse L1
                    </label>
                    <label className="checkbox-item">
                      <input type="checkbox" name="products" value="Zenmuse P1" />
                      Zenmuse P1
                    </label>
                    <label className="checkbox-item">
                      <input type="checkbox" name="products" value="Inspire 1" />
                      Inspire 1
                    </label>
                    <label className="checkbox-item">
                      <input type="checkbox" name="products" value="Matrice 30 Series" />
                      Matrice 30 Series
                    </label>
                    <label className="checkbox-item">
                      <input type="checkbox" name="products" value="Zenmuse H20 Series" />
                      Zenmuse H20 Series
                    </label>
                    <label className="checkbox-item">
                      <input type="checkbox" name="products" value="DJI FlightHub 2" />
                      DJI FlightHub 2
                    </label>
                    <label className="checkbox-item">
                      <input type="checkbox" name="products" value="Matrice 2 Enterprise Zoom/Dual" />
                      Matrice 2 Enterprise Zoom/Dual
                    </label>
                    <label className="checkbox-item">
                      <input type="checkbox" name="products" value="DJI Dock" />
                      DJI Dock
                    </label>
                    <label className="checkbox-item">
                      <input type="checkbox" name="products" value="Zenmuse H20N" />
                      Zenmuse H20N
                    </label>
                    <label className="checkbox-item">
                      <input type="checkbox" name="products" value="Matrice 350 RTK" />
                      Matrice 350 RTK
                    </label>
                    <label className="checkbox-item">
                      <input type="checkbox" name="products" value="Mavic 3E" />
                      Mavic 3E
                    </label>
                    <label className="checkbox-item">
                      <input type="checkbox" name="products" value="Mavic 3T" />
                      Mavic 3T
                    </label>
                    <label className="checkbox-item">
                      <input type="checkbox" name="products" value="Zenmuse L2" />
                      Zenmuse L2
                    </label>
                    <label className="checkbox-item">
                      <input type="checkbox" name="products" value="Mavic 3M" />
                      Mavic 3M
                    </label>
                    <label className="checkbox-item">
                      <input type="checkbox" name="products" value="DJI Dock 2" />
                      DJI Dock 2
                    </label>
                    <label className="checkbox-item">
                      <input type="checkbox" name="products" value="Zenmuse H30 Series" />
                      Zenmuse H30 Series
                    </label>
                  </div>
                </div>
              </div>

              <div className="form-row">
                <div className="form-group full-width">
                  <p className="privacy-notice">
                    {t.privacyNotice || "DJI is committed to protecting and respecting your privacy, and we'll only use your personal information to administer your account and to provide the products and services you requested from us. From time to time, we would like to contact you about our products and services, as well as other content that may be of interest to you."}
                  </p>
                </div>
              </div>

              <div className="form-row">
                <div className="form-group full-width">
                  <label className="checkbox-consent">
                    <input type="checkbox" name="consent" required />
                    {t.consentText || "I agree to receive other communications from DJI*"}
                  </label>
                </div>
              </div>

              <div className="form-row">
                <div className="form-group full-width">
                  <p className="unsubscribe-text">
                    {t.unsubscribeText || "You may unsubscribe at any time. For more information, please review our "}<a href="/policy">{t.privacyPolicy || "Privacy Policy"}</a>.
                  </p>
                </div>
              </div>

              <div className="form-row">
                <div className="form-group full-width">
                  <p className="policy-text">
                    {t.policyText || "By clicking submit below, you consent to allow DJI to store and process the (the personal information submitted above to provide the consent requested."}
                  </p>
                </div>
              </div>

              <div className="form-row">
                <button type="submit" className="btn btn-primary">
                  {t.submit || "Submit"}
                </button>
              </div>
            </form>
          </div>
        </main>
      </div>
    </div>
  );
}
