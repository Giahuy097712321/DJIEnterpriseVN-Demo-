import React from "react";
import {
  IoBagOutline,
  IoHeadsetOutline,
  IoLocationOutline,
} from "react-icons/io5";
import { IoIosArrowForward } from "react-icons/io";
import "./topFooter.css";

const TopFooter = () => {
  return (
    <section className="top-footer">
      <div className="top-footer-container">

        {/* ===== Mua ở đâu ===== */}
        <a
          href="https://where-to-buy.com"
          target="_blank"
          rel="noopener noreferrer"
          className="top-footer-item"
        >
          <div className="tf-icon-wrapper">
            <IoBagOutline className="tf-icon" />
          </div>

          <h4 className="tf-title">Mua ở đâu</h4>

          <span className="tf-link">
            Xem thêm <IoIosArrowForward  className="tf-arrow" />
          </span>
        </a>


        {/* ===== Hỗ trợ ===== */}
        <a
          href="https://support.com"
          target="_blank"
          rel="noopener noreferrer"
          className="top-footer-item"
        >
          <div className="tf-icon-wrapper">
            <IoHeadsetOutline className="tf-icon" />
          </div>

          <h4 className="tf-title">Hỗ trợ</h4>

          <span className="tf-link">
            Xem thêm <IoIosArrowForward  className="tf-arrow" />
          </span>
        </a>


        {/* ===== Học viện Drone ===== */}
        <a
          href="https://uavtrainningcenter.vn/"
          target="_blank"
          rel="noopener noreferrer"
          className="top-footer-item"
        >
          <div className="tf-icon-wrapper">
            <IoLocationOutline className="tf-icon" />
          </div>

          <h4 className="tf-title">Học viện Drone</h4>

          <span className="tf-link">
            Xem thêm <IoIosArrowForward  className="tf-arrow" />
          </span>
        </a>

      </div>
    </section>
  );
};

export default TopFooter;
