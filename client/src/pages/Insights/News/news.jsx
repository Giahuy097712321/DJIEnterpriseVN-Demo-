import "./news.css";
 import {Link} from "react-router-dom";
import { useLanguage } from "../../../context/LanguageContext";
import { newsText } from "../../../locales/news";

export default function News() {
  const { lang } = useLanguage();
  // 2. Lấy đúng bộ text
  const t = newsText[lang];
  return (
    <div className="news">
      {/* HERO */}
      <div className="news-hero">

        <h1><span className="mr-4">{t.badge}</span>{t.title}</h1>
      </div>

      {/* BODY */}
      <div className="news-body">
        {/* SIDEBAR */}
        <ul className="news-menu">
          <li className="active">{t.all}</li>
          <li>{t.industry}</li>
          <li>{t.publicSafety}</li>
          <li>{t.aec}</li>
          <li>{t.oilGas}</li>
          <li>{t.electricity}</li>
          <li>{t.construction}</li>
        </ul>

        {/* CONTENT */}
       

        <div className="news-list">

          <Link
            to="/insights/news/newsDetail"
            className="news-item big"
          >
            <img src="https://www-cdn.djiits.com/cms/uploads/b3a3c4f60a196e3e0d8fb8cda331ed2a@630*310.jpg" />
            <h3>Zenmuse L3 launches DJI's First Long-Range LiDAR</h3>
            <span>2023-11-04</span>
          </Link>

          <Link
            to="/insights/news/newsDetail"
            className="news-item"
          >
            <img src="https://www-cdn.djiits.com/cms/uploads/6737bdc3b1e98e1b7ef3e05fee3eb6ca@262*146.jpg" />
            <h4>DJI Dock 3 Delivers Drone-in-a-Box</h4>
          </Link>

          <Link
            to="/insights/news/newsDetail"
            className="news-item"
          >
            <img src="https://www-cdn.djiits.com/cms/uploads/6737bdc3b1e98e1b7ef3e05fee3eb6ca@262*146.jpg" />
            <h4>DJI Matrice 4 Series</h4>
          </Link>

        </div>

      </div>

      <button className="load-more">{t.loadMore}</button>
    </div>
  );
}
