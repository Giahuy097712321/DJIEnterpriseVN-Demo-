import "./Footer.css";
import { IoMailOutline, IoLogoFacebook, IoLogoYoutube, IoLogoInstagram } from "react-icons/io5";
import { FaXTwitter } from "react-icons/fa6";
import { IoGlobeOutline } from "react-icons/io5";
import Button from '@mui/material/Button';


const Footer = () => {
    return (
        <footer className="footer">
            <div className="footer-container">

                <div className="footer-column">
                    <h4>Product Categories</h4>
                    <a href="#">Consumer</a>
                    <a href="#">Professional</a>
                    <a href="#">Enterprise</a>
                    <a href="#">Components</a>

                    <h4 className="mt">Service Plan</h4>
                    <a href="#">DJI Care</a>
                    <a href="#">DJI Care Refresh</a>
                </div>

                <div className="footer-column">
                    <h4>Where to Buy</h4>
                    <a href="#">DJI Online Store</a>
                    <a href="#">Flagship Stores</a>
                    <a href="#">DJI-Operated Stores</a>
                    <a href="#">Retail Stores</a>
                    <a href="#">Pro Retailers</a>

                    <h4 className="mt">Cooperation</h4>
                    <a href="#">Become a Dealer</a>
                    <a href="#">Apply for Authorized Store</a>
                </div>

                <div className="footer-column">
                    <h4>Support</h4>
                    <a href="#">Product Support</a>
                    <a href="#">Repair Services</a>
                    <a href="#">Help Center</a>
                    <a href="#">Download Center</a>
                    <a href="#">Security and Privacy</a>
                </div>

                <div className="footer-column">
                    <h4>Explore</h4>
                    <a href="#">Newsroom</a>
                    <a href="#">Buying Guides</a>
                    <a href="#">Mini Drones</a>
                    <a href="#">DJI Camera Drones</a>
                </div>

                <div className="footer-column">
                    <h4>Community</h4>
                    <a href="#">SkyPixel</a>
                    <a href="#">DJI Forum</a>
                    <a href="#">Developer</a>

                    <h4 className="mt">Subscribe</h4>

                    <div className="subscribe">
                        <input type="email" placeholder="Your email address" />
                        <button className="subscribe-btn">
                            <IoMailOutline />
                        </button>
                    </div>


                </div>

            </div>

            {/* ===== FOOTER BOTTOM ===== */}
            <div className="footer-bottom">
                {/* Row 1 */}
                <div className="footer-bottom-row">
                    <div className="footer-left">
                        <a href="#">Who We Are</a>
                        <a href="#">Contact Us</a>
                        <a href="#">Careers</a>
                        <a href="#">Dealer Portal</a>
                        <a href="#">RoboMaster</a>
                        <a href="#">DJI Entertainment</a>
                    </div>

                    <div className="footer-right social-icons">
                        <a href="#"><IoLogoFacebook /></a>
                        <a href="#"><FaXTwitter /></a>
                        <a href="#"><IoLogoYoutube /></a>
                        <a href="#"><IoLogoInstagram /></a>
                    </div>
                </div>

                {/* Row 2 */}
                <div className="footer-bottom-row">
                    <div className="footer-left small-text">
                        <a href="#">DJI Privacy Policy</a>
                        <span>·</span>
                        <a href="#">Use of Cookies</a>
                        <span>·</span>
                        <a href="#">Terms of Use</a>
                        <span>·</span>
                        <a href="#">Business Information</a>
                        <span>·</span>
                        <a href="#">Do Not Sell Or Share My Personal Information</a>
                        <span>·</span>
                        <a href="#">Cookie Preferences</a>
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
