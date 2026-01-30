import "./Footer.css";
import {
    IoMailOutline,
    IoLogoFacebook,
    IoLogoYoutube,
    IoLogoInstagram,
} from "react-icons/io5";
import { FaXTwitter } from "react-icons/fa6";
import { Link } from "react-router-dom";
import { useLanguage } from "../../context/LanguageContext";
import { footerText } from "../../locales/footer";

const Footer = () => {
    const { lang } = useLanguage();
    // 2. Lấy đúng bộ text
    const t = footerText[lang];
    return (
        <footer className="footer">
            <div className="footer-container">

                <div className="footer-column">
                    <h4>{t.productCategories}</h4>
                    <Link to="#">{t.consumer}</Link>
                    <Link to="#">{t.professional}</Link>
                    <Link to="#">{t.enterprise}</Link>
                    <Link to="#">{t.components}</Link>

                    <h4 className="mt">{t.servicePlan}</h4>
                    <Link to="#">{t.djiCare}</Link>
                    <Link to="#">{t.djiCareRefresh}</Link>
                </div>

                <div className="footer-column">
                    <h4>{t.whereToBuy}</h4>
                    <Link to="#">{t.djiOnlineStore}</Link>
                    <Link to="#">{t.flagshipStores}</Link>
                    <Link to="#">{t.djiOperatedStores}</Link>
                    <Link to="#">{t.retailStores}</Link>
                    <Link to="#">{t.proRetailers}</Link>

                    <h4 className="mt">{t.cooperation}</h4>
                    <Link to="#">{t.becomeADealer}</Link>
                    <Link to="#">{t.applyForAuthorizedStore}</Link>
                </div>

                <div className="footer-column">
                    <h4>{t.support}</h4>
                    <Link to="#">{t.productSupport}</Link>
                    <Link to="#">{t.repairServices}</Link>
                    <Link to="#">{t.helpCenter}</Link>
                    <Link to="#">{t.downloadCenter}</Link>
                    <Link to="#">{t.securityAndPrivacy}</Link>
                </div>

                <div className="footer-column">
                    <h4>{t.explore}</h4>
                    <Link to="#">{t.newsroom}</Link>
                    <Link to="#">{t.buyingGuides}</Link>
                    <Link to="#">{t.miniDrones}</Link>
                    <Link to="#">{t.djiCameraDrones}</Link>
                </div>

                <div className="footer-column">
                    <h4>{t.community}</h4>
                    <Link to="#">{t.skyPixel}</Link>
                    <Link to="#">{t.djiForum}</Link>
                    <Link to="#">{t.developer}</Link>

                    <h4 className="mt">{t.subscribe}</h4>
                    <div className="subscribe">
                        <input
                            type="email"
                            placeholder={t.emailPlaceholder}
                        />
                        <button className="subscribe-btn">
                            <IoMailOutline />
                        </button>
                    </div>
                </div>

            </div>

            {/* ===== TOP LINKS ===== */}
            <div className="footer-top-links">
                <div className="footer-left">
                    <div className="footer-left">
                        <Link to="#">{t.whoWeAre}</Link>
                        <Link to="/contact">{t.contactUs}</Link>
                        <Link to="#">{t.careers}</Link>
                        <Link to="#">{t.dealerPortal}</Link>
                        <Link to="#">{t.roboMaster}</Link>
                        <Link to="#">{t.djiEntertainment}</Link>
                    </div>

                </div>

                <div className="footer-right social-icons">
                    <Link to="#"><IoLogoFacebook /></Link>
                    <Link to="#"><FaXTwitter /></Link>
                    <Link to="#"><IoLogoYoutube /></Link>
                    <Link to="#"><IoLogoInstagram /></Link>
                </div>
            </div>

            {/* ===== FOOTER BOTTOM ===== */}
            <div className="footer-bottom">
                <div className="footer-bottom-row">
                    <div className="footer-left small-text">
                        <Link to="#">{t.privacyPolicy}</Link>
                        <span>·</span>
                        <Link to="#">{t.useOfCookies}</Link>
                        <span>·</span>
                        <Link to="/policy">{t.termsOfUse}</Link>
                        <span>·</span>
                        <Link to="#">{t.businessInformation}</Link>
                        <span>·</span>
                        <Link to="#">{t.doNotSellOrShare}</Link>
                        <span>·</span>
                        <Link to="#">{t.cookiePreferences}</Link>
                    </div>
                </div>

                <p className="copyright">
                    Copyright © 2026 DJI All Rights Reserved.
                </p>
            </div>
        </footer>
    );
};

export default Footer;
