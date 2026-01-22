import React, { useEffect } from 'react';
import { Link } from 'react-router-dom';
import './PublicSafety.css'; // Import file CSS

const PublicSafety = () => {
  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  // --- DỮ LIỆU TĨNH ---
  const heroData = {
    title: "Public Safety",
    subtitle: "Drones elevate public safety agencies by enhancing response times, reducing operational costs, and improving decision-making while ensuring the safety of personnel in critical operations.",
    bgImage: "https://images.unsplash.com/photo-1558253193-4a154c1e7a4b?q=80&w=2070&auto=format&fit=crop"
  };

  const sections = [
    {
      id: "law-enforcement",
      title: "Law Enforcement",
      description: "Drones offer police departments enhanced situational insight, safer operations for officers and bystanders, cost savings, and better-informed decisions, serving communities more effectively.",
      layout: "grid-3",
      items: [
        {
          title: "Mission Situational Awareness",
          desc: "Gain aerial intel on developing situations with real-time, high-quality imagery, supporting ground teams and enhancing decision-making.",
          image: "https://images.unsplash.com/photo-1527011046414-4781f1f94f8c?q=80&w=2069&auto=format&fit=crop"
        },
        {
          title: "First Response",
          desc: "Reduce response time and allocate resources more effectively with timely drone as first Responder (DFR) operations.",
          image: "https://images.unsplash.com/photo-1527011046414-4781f1f94f8c?q=80&w=2069&auto=format&fit=crop"
        },
        {
          title: "Collision Reconstruction and Forensics",
          desc: "Clear roads faster with efficient and accurate drone-based data collection and reconstruction. Ensure personnel safety and digitize your forensics process.",
          image: "https://images.unsplash.com/photo-1527011046414-4781f1f94f8c?q=80&w=2069&auto=format&fit=crop"
        }
      ]
    },
    {
      id: "firefighting",
      title: "Firefighting",
      description: "Drones offer firefighters enhanced safety and versatility, providing thermal imaging to pinpoint hotspots in urban fires, wildfires, and more, ensuring efficient, informed responses.",
      layout: "grid-3",
      items: [
        {
          title: "Urban Fires",
          desc: "Tackle urban fire emergencies with drone thermal readings; improve your response efforts by localizing hotspots and deploying teams more effectively.",
          image: "https://images.unsplash.com/photo-1527011046414-4781f1f94f8c?q=80&w=2069&auto=format&fit=crop"
        },
        {
          title: "Wildfires",
          desc: "Enhance wildfire response by providing critical aerial information. Identify hotspots more accurately and improve responder safety while aiding in the strategic deployment of resources.",
          image: "https://images.unsplash.com/photo-1527011046414-4781f1f94f8c?q=80&w=2069&auto=format&fit=crop"
        },
        {
          title: "Additional Response",
          desc: "Diversify your response scope for Hazmat, water rescue, and other emergencies with multi-purpose aerial support.",
          image: "https://images.unsplash.com/photo-1527011046414-4781f1f94f8c?q=80&w=2069&auto=format&fit=crop"
        }
      ]
    },
    {
      id: "emergency-response",
      title: "Emergency Response",
      description: "Leverage drones to gather essential visual and thermal information, improving both preventative measures and tactical responses in the face of natural disasters such as floods, landslides, and earthquakes.",
      layout: "single",
      items: [
        {
          title: "Disaster Prevention and Response",
          desc: "Harness the power of drones to capture critical visual and thermal data, enhancing prevention strategies and response tactics during natural disasters, including floods, landslides, earthquakes, and more.",
          image: "https://images.unsplash.com/photo-1469571486292-0ba58a3f068b?q=80&w=2070&auto=format&fit=crop"
        }
      ]
    },
    {
      id: "search-rescue",
      title: "Search and Rescue",
      description: "First responders are turning to DJI's aerial solutions to aid in search and rescue missions. Drones can efficiently scan vast areas and help pinpoint individuals in distress thanks to high-resolution visual and thermal sensors",
      layout: "single",
      items: [
        {
          title: "Search and Rescue",
          desc: "Optimize search and rescue missions by swiftly scanning extensive and difficult-to-navigate landscapes, utilizing aerial thermal imaging to pinpoint the whereabouts of lost individuals.",
          image: "https://images.unsplash.com/photo-1469571486292-0ba58a3f068b?q=80&w=2070&auto=format&fit=crop"
        }
      ]
    },
    {
      id: "private-security",
      title: "Private Security",
      description: "Utilize drones for rapid security scans over vast expanses, detecting security risks and bolstering ground teams with superior situational insights.",
      layout: "single",
      items: [
        {
          title: "Private Security",
          desc: "Swiftly patrol large areas to identify potential security threats and support ground teams with enhanced situational awareness.",
          image: "https://images.unsplash.com/photo-1469571486292-0ba58a3f068b?q=80&w=2070&auto=format&fit=crop"
        }
      ]
    },
    {
      id: "wildlife-protection",
      title: "Wildlife Protection",
      description: "Wildlife monitoring and preservation are crucial yet challenging endeavors. Integration of drone technology can facilitate monitoring and protection of wildlife.",
      layout: "single",
      items: [
        {
          title: "Wildlife Protection",
          desc: "Drones enhance the efficiency of monitoring by quickly covering vast areas and pinpointing subjects of interest with high-resolution zoom and thermal imaging cameras.",
          image: "https://images.unsplash.com/photo-1469571486292-0ba58a3f068b?q=80&w=2070&auto=format&fit=crop"
        }
      ]
    }
  ];

  return (
    <div className="ps-container-fluid">
      
      {/* --- HERO SECTION --- */}
      <div className="ps-hero">
        <div className="ps-hero-bg">
          <img 
            src={heroData.bgImage} 
            alt={heroData.title} 
            className="ps-hero-img"
          />
          <div className="ps-hero-overlay"></div>
        </div>

        <div className="ps-hero-content">
          <h1 className="ps-hero-title">{heroData.title}</h1>
          <p className="ps-hero-subtitle">
            {heroData.subtitle}
          </p>
        </div>
      </div>

      {/* --- CONTENT SECTIONS --- */}
      <div className="ps-content-bg">
        <div className="ps-main-container">
          
          {sections.map((section) => (
            <div key={section.id} id={section.id} className="ps-section">
              
              {/* Header của Section */}
              <div className="ps-section-header">
                <h2 className="ps-section-title">
                  {section.title}
                </h2>
                <p className="ps-section-desc">
                  {section.description}
                </p>
              </div>

              <div className="ps-section-body">
                  <h3 className="ps-app-heading">Applications</h3>
                  
                  {/* Grid Layout: Chọn class dựa trên layout config */}
                  <div className={`ps-grid ${section.layout === 'grid-3' ? 'ps-grid-3' : 'ps-grid-2'}`}>
                    
                    {section.items.map((item, idx) => (
                      <Link 
                        to="/industries/public-safety/situational-awareness" 
                        key={idx} 
                        className="ps-card group" // group class để support hover effect cho ảnh con nếu cần
                      >
                        
                        {/* Ảnh Card */}
                        <div className="ps-card-img-wrapper">
                          <img 
                            src={item.image} 
                            alt={item.title} 
                            className="ps-card-img"
                          />
                        </div>
                        
                        {/* Nội dung Card */}
                        <div className="ps-card-body">
                          <h4 className="ps-card-title">
                            {item.title}
                          </h4>
                          <p className="ps-card-desc">
                            {item.desc}
                          </p>
                        </div>

                      </Link>
                    ))}

                  </div>
              </div>

            </div>
          ))}
          
        </div>
      </div>

    </div>
  );
};

export default PublicSafety;