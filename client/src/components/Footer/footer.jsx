import "./Footer.css";
import {
    IoMailOutline,
    IoLogoFacebook,
    IoLogoYoutube,
    IoLogoInstagram,
    IoGlobeOutline
} from "react-icons/io5";
import { FaXTwitter } from "react-icons/fa6";
import { Link } from "react-router-dom";

const Footer = () => {
    return (
        <footer className="footer">
            <div className="footer-container">

                <div className="footer-column">
                    <h4>Product Categories</h4>
                    <Link to="#">Consumer</Link>
                    <Link to="#">Professional</Link>
                    <Link to="#">Enterprise</Link>
                    <Link to="#">Components</Link>

                    <h4 className="mt">Service Plan</h4>
                    <Link to="#">DJI Care</Link>
                    <Link to="#">DJI Care Refresh</Link>
                </div>

                <div className="footer-column">
                    <h4>Where to Buy</h4>
                    <Link to="#">DJI Online Store</Link>
                    <Link to="#">Flagship Stores</Link>
                    <Link to="#">DJI-Operated Stores</Link>
                    <Link to="#">Retail Stores</Link>
                    <Link to="#">Pro Retailers</Link>

                    <h4 className="mt">Cooperation</h4>
                    <Link to="#">Become a Dealer</Link>
                    <Link to="#">Apply for Authorized Store</Link>
                </div>

                <div className="footer-column">
                    <h4>Support</h4>
                    <Link to="#">Product Support</Link>
                    <Link to="#">Repair Services</Link>
                    <Link to="#">Help Center</Link>
                    <Link to="#">Download Center</Link>
                    <Link to="#">Security and Privacy</Link>
                </div>

                <div className="footer-column">
                    <h4>Explore</h4>
                    <Link to="#">Newsroom</Link>
                    <Link to="#">Buying Guides</Link>
                    <Link to="#">Mini Drones</Link>
                    <Link to="#">DJI Camera Drones</Link>
                </div>

                <div className="footer-column">
                    <h4>Community</h4>
                    <Link to="#">SkyPixel</Link>
                    <Link to="#">DJI Forum</Link>
                    <Link to="#">Developer</Link>

                    <h4 className="mt">Subscribe</h4>
                    <div className="subscribe">
                        <input type="email" placeholder="Your email address" />
                        <button className="subscribe-btn">
                            <IoMailOutline />
                        </button>
                    </div>
                </div>

            </div>

            {/* ===== TOP LINKS ===== */}
            <div className="footer-top-links">
                <div className="footer-left">
                    <Link to="#">Who We Are</Link>
                    <Link to="/contact">
                        Contact Us
                    </Link>
                    <Link to="#">Careers</Link>
                    <Link to="#">Dealer Portal</Link>
                    <Link to="#">RoboMaster</Link>
                    <Link to="#">DJI Entertainment</Link>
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
                        <Link to="#">DJI Privacy Policy</Link>
                        <span>·</span>
                        <Link to="#">Use of Cookies</Link>
                        <span>·</span>
                        <Link to="#">Terms of Use</Link>
                        <span>·</span>
                        <Link to="#">Business Information</Link>
                        <span>·</span>
                        <Link to="#">Do Not Sell Or Share My Personal Information</Link>
                        <span>·</span>
                        <Link to="#">Cookie Preferences</Link>
                    </div>

                    <div className="footer-right language">
                        <IoGlobeOutline />
                        <span>English</span>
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
