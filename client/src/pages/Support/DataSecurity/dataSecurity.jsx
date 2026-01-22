import "./dataSecurity.css";

const sections = [
  {
    title: "How You Control What Data DJI Can Access",
    desc: "DJI will not access any user data unless the user grants DJI permission to do so.",
    image: "/images/control-data.png",
  },
  {
    title: "Data Encrypted for Enhanced Security",
    desc: "Data transmitted between the drone and the ground station is encrypted.",
    icons: ["Drone", "Smart Controller", "DJI Services", "Third-party Protection"],
  },
  {
    title: "Secure Device Media Storage",
    desc: "DJI Enterprise drones support encrypted onboard storage to protect sensitive data.",
    image: "/images/controller.png",
  },
  {
    title: "Cloud Data Storage Security",
    desc: "DJI uses trusted cloud providers to ensure data security and availability.",
    icons: ["Users", "Cloud", "Applications"],
  },
  {
    title: "Erasable Data",
    desc: "Users can erase all data generated during drone operation at any time.",
    icons: ["DJI Pilot App", "Device Reset", "Account Removal"],
  },
];

const DataSecurity = () => {
  return (
    <div className="data-page">
      {/* HERO */}
      <section className="data-hero">
        <h1>TEST DATA SECURITY</h1>
        <p>
          DJI is driven by the relentless pursuit of making complex technology
          accessible to all. Nowhere is this commitment more visible than in how
          we help commercial, civil, and government users around the world.
        </p>
      </section>

      {/* CONTENT */}
      <section className="data-content">
        {sections.map((item, index) => (
          <div className="data-card" key={index}>
            <div className="data-card-left">
              <h2>{item.title}</h2>
              <p>{item.desc}</p>

              {item.icons && (
                <div className="data-icons">
                  {item.icons.map((icon, i) => (
                    <div className="data-icon" key={i}>
                      <div className="icon-box" />
                      <span>{icon}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {item.image && (
              <div className="data-card-right">
                <img src={item.image} alt="" />
              </div>
            )}
          </div>
        ))}
      </section>
    </div>
  );
};

export default DataSecurity;
