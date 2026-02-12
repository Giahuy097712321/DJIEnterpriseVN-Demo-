import React, { useEffect, useState } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { useLanguage } from "../../context/LanguageContext";
import { eventsText } from "../../locales/events";
import "./eventDetail.css";

const API_URL = import.meta.env.VITE_API_URL;

export default function EventDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { lang } = useLanguage();
  const t = eventsText[lang];

  const [event, setEvent] = useState(null);
  const [relatedEvents, setRelatedEvents] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchEvent = async () => {
      try {
        const response = await fetch(`${API_URL}/api/events/${id}?lang=${lang}`);
        const data = await response.json();

        if (data.success && data.data) {
          setEvent(data.data);

          // Fetch related events (same industry or type)
          const relatedUrl = `${API_URL}/api/events?limit=3&lang=${lang}`;
          const relatedResponse = await fetch(relatedUrl);
          const relatedData = await relatedResponse.json();

          if (relatedData.success) {
            setRelatedEvents(
              relatedData.data
                .filter((e) => e.id !== parseInt(id))
                .slice(0, 3)
            );
          }
        } else {
          navigate("/events");
        }
      } catch (error) {
        console.error("Error fetching event:", error);
        navigate("/events");
      } finally {
        setLoading(false);
      }
    };

    fetchEvent();
  }, [id, navigate, lang]);

  if (loading) {
    return <div className="loading-container">{t.loading}</div>;
  }

  if (!event) {
    return <div className="not-found-container">{t.eventNotFound}</div>;
  }

  const formatDate = (dateString) => {
    const options = { year: "numeric", month: "long", day: "numeric" };
    return new Date(dateString).toLocaleDateString(
      lang === "en" ? "en-US" : "vi-VN",
      options
    );
  };

  const formatTime = (dateString) => {
    const options = { hour: "2-digit", minute: "2-digit" };
    return new Date(dateString).toLocaleTimeString(
      lang === "en" ? "en-US" : "vi-VN",
      options
    );
  };

  return (
    <div className="event-detail">
      {/* BACK BUTTON */}
      <div className="event-detail-header">
        <Link to="/events" className="back-button">
          ← {t.backToEvents}
        </Link>
      </div>

      {/* HERO IMAGE */}
      <div className="event-detail-hero">
        <img
          src={event.image || "/default-event.jpg"}
          alt={event.title}
          className="event-detail-image"
        />
        <div className="event-detail-overlay">
          {event.eventType && (
            <span className="event-type-badge">{event.eventType}</span>
          )}
        </div>
      </div>

      {/* MAIN CONTENT */}
      <div className="event-detail-content">
        <div className="event-detail-main">
          <h1 className="event-detail-title">{event.title}</h1>

          {/* META INFORMATION */}
          <div className="event-detail-meta">
            {event.startDate && (
              <div className="meta-item">
                <span className="meta-icon">📅</span>
                <div className="meta-detail">
                  <strong>{t.date}</strong>
                  <p>
                    {formatDate(event.startDate)}
                    {event.endDate && event.startDate !== event.endDate && (
                      <>
                        <br />
                        {t.to} {formatDate(event.endDate)}
                      </>
                    )}
                  </p>
                </div>
              </div>
            )}

            {event.location && (
              <div className="meta-item">
                <span className="meta-icon">📍</span>
                <div className="meta-detail">
                  <strong>{t.location}</strong>
                  <p>{event.location}</p>
                </div>
              </div>
            )}

            {event.venue && (
              <div className="meta-item">
                <span className="meta-icon">🏪</span>
                <div className="meta-detail">
                  <strong>{t.venue}</strong>
                  <p>{event.venue}</p>
                </div>
              </div>
            )}

            {event.industry && (
              <div className="meta-item">
                <span className="meta-icon">🏢</span>
                <div className="meta-detail">
                  <strong>{t.industry}</strong>
                  <p>{event.industry}</p>
                </div>
              </div>
            )}

            {event.region && (
              <div className="meta-item">
                <span className="meta-icon">🌍</span>
                <div className="meta-detail">
                  <strong>{t.region}</strong>
                  <p>{event.region}</p>
                </div>
              </div>
            )}
          </div>

          {/* DESCRIPTION */}
          {event.description && (
            <div className="event-detail-description">
              <h2>{t.description}</h2>
              <p>{event.description}</p>
            </div>
          )}

          {/* CONTENT */}
          {event.content && (
            <div className="event-detail-full-content">
              <h2>{t.details}</h2>
              <div
                className="rich-content"
                dangerouslySetInnerHTML={{ __html: event.content }}
              />
            </div>
          )}

          {/* CTA BUTTONS */}
          <div className="event-detail-cta">
            {event.registrationUrl && (
              <a
                href={event.registrationUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-primary large"
              >
                {t.registerNow}
              </a>
            )}
            <Link to="/events" className="btn btn-secondary large">
              {t.browseMoreEvents}
            </Link>
          </div>
        </div>

        {/* SIDEBAR */}
        <aside className="event-detail-sidebar">
          {/* QUICK INFO BOX */}
          <div className="sidebar-box">
            <h3>{t.eventInfo}</h3>
            <div className="info-item">
              <span className="label">{t.eventType}</span>
              <span className="value">{event.eventType || "N/A"}</span>
            </div>
            {event.industry && (
              <div className="info-item">
                <span className="label">{t.industry}</span>
                <span className="value">{event.industry}</span>
              </div>
            )}
            {event.region && (
              <div className="info-item">
                <span className="label">{t.region}</span>
                <span className="value">{event.region}</span>
              </div>
            )}
          </div>

          {/* RELATED EVENTS */}
          {relatedEvents.length > 0 && (
            <div className="sidebar-box">
              <h3>{t.relatedEvents}</h3>
              <div className="related-events-list">
                {relatedEvents.map((relEvent) => (
                  <Link
                    key={relEvent.id}
                    to={`/events/${relEvent.id}`}
                    className="related-event-item"
                  >
                    <img
                      src={relEvent.image || "/default-event.jpg"}
                      alt={relEvent.title}
                    />
                    <div className="related-event-info">
                      <h4>{relEvent.title}</h4>
                      <p>{formatDate(relEvent.startDate)}</p>
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          )}

          {/* SHARE */}
          <div className="sidebar-box">
            <h3>{t.share}</h3>
            <div className="social-share">
              <a
                href={`https://www.facebook.com/sharer/sharer.php?u=${window.location.href}`}
                target="_blank"
                rel="noopener noreferrer"
                className="social-icon"
              >
                f
              </a>
              <a
                href={`https://twitter.com/intent/tweet?url=${window.location.href}&text=${event.title}`}
                target="_blank"
                rel="noopener noreferrer"
                className="social-icon"
              >
                𝕏
              </a>
              <a
                href={`https://www.linkedin.com/sharing/share-offsite/?url=${window.location.href}`}
                target="_blank"
                rel="noopener noreferrer"
                className="social-icon"
              >
                in
              </a>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
