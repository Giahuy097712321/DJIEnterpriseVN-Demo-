import "./dataSecurity.css";
import { useLanguage } from "../../../context/LanguageContext";
import { dataSecurityText } from "../../../locales/dataSecurity";

export default function DataSecurity() {
  const { lang } = useLanguage();
  const t = dataSecurityText[lang];
  return (
    <div className="ds">
      <section className="ds-hero">
        <h1>{t.hero.title}</h1>
        <p>{t.hero.desc}</p>
      </section>

      <section className="ds-card">
        <div>
          <h2>{t.card1.title}</h2>
          <p>{t.card1.desc}</p>
        </div>
        <img src="https://www-cdn.djiits.com/dps/f1d3cd9f49e741af3fe6da4e84b8a698.jpg" />
      </section>

      <section className="ds-card">
        <div>
          <h2>{t.card2.title}</h2>
          <p>{t.card2.desc}</p>
        </div>
        <img src="https://www-cdn.djiits.com/dps/78203c87f5a01934eade7e464998e2d3.png" />
      </section>

      <section className="ds-card">
        <div>
          <h2>{t.card3.title}</h2>
          <p>{t.card3.desc}</p>
        </div>
        <img src="https://www-cdn.djiits.com/dps/7a6d9171945e0350d5332d84004a2fec.jpg" />
      </section>

      <section className="ds-card">
        <div>
          <h2>{t.card4.title}</h2>
          <p>{t.card4.desc}</p>
        </div>
        <img src="https://www-cdn.djiits.com/dps/0e911b0db18daa5ffb186993bda0f8cd.png" />
      </section>

      <section className="ds-card">
        <div>
          <h2>{t.card5.title}</h2>
          <p>{t.card5.desc}</p>
        </div>
        <img src="https://www-cdn.djiits.com/dps/c5162a172573f816f53412dd23dee08d.jpg" />
      </section>

      <section className="ds-card">
        <div>
          <h2>{t.card6.title}</h2>
          <p>{t.card6.desc}</p>
        </div>
        <img src="https://www-cdn.djiits.com/dps/3a573189050e57df0c7138c709316283.png" />
      </section>

      <section className="ds-footer">
        <h2>{t.footer.title}</h2>
        <p>{t.footer.desc}</p>
      </section>
    </div>
  );
}
