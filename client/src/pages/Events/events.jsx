import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useLanguage } from "../../context/LanguageContext";
import { eventsText } from "../../locales/events";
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
        <h1>
          <span className="events-badge">{t.badge || "EVENTS"}</span>
          <span className="events-title-text">{t.title}</span>
        </h1>
        <p className="events-hero-subtitle">{t.subtitle}</p>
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
                          <span className="meta-icon">📅</span>
                          {formatDate(event.startDate)}
                          {event.endDate &&
                            event.startDate !== event.endDate && (
                              <>
                                {" - "}
                                {formatDate(event.endDate)}
                              </>
                            )}
                        </div>
                      )}
                      {event.location && (
                        <div className="event-location">
                          <span className="meta-icon">📍</span>
                          {event.location}
                        </div>
                      )}
                      {event.venue && (
                        <div className="event-venue">
                          <span className="meta-icon">🏪</span>
                          {event.venue}
                        </div>
                      )}
                      {event.industry && (
                        <div className="event-industry">
                          <span className="meta-icon">🏢</span>
                          {event.industry}
                        </div>
                      )}
                      {event.region && (
                        <div className="event-region">
                          <span className="meta-icon">🌍</span>
                          {event.region}
                        </div>
                      )}
                    </div>
                    <div className="event-actions">
                      <Link
                        to={`/events/${event.id}`}
                        className="btn btn-secondary"
                      >
                        {t.viewDetails}
                      </Link>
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
        </main>
      </div>
    </div>
  );
}
