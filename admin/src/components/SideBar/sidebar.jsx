import { useState } from "react";
import { Link } from "react-router-dom";
// Đã thêm FaBoxOpen vào dòng import bên dưới
import { FaHome, FaAngleRight, FaIndustry, FaWpexplorer, FaBoxOpen, FaLayerGroup } from "react-icons/fa";
import { IoNewspaper } from "react-icons/io5";
import { GiArchiveResearch } from "react-icons/gi";
import { MdAdminPanelSettings } from "react-icons/md";
import { BsCalendar2EventFill } from "react-icons/bs";
import { PiFlagBannerFill } from "react-icons/pi";
import { FiLogOut } from "react-icons/fi";
import { FaUserShield } from "react-icons/fa";
import { BsDatabaseFillLock } from "react-icons/bs";
import { IoTextSharp } from "react-icons/io5";
import { MdEco } from "react-icons/md";
import { FaPhone } from "react-icons/fa6";
import { GrServices } from "react-icons/gr";

import "./sidebar.css";

const Sidebar = () => {
  const [activeTab, setActiveTab] = useState(null);
  const [openSub, setOpenSub] = useState(false);

  //ĐĂNG XUẤT 
  const handleLogout = () => {
    localStorage.removeItem("token"); // hoặc clear auth
    window.location.href = "/login";  // redirect
  };

  const toggleSubmenu = (index) => {
    if (activeTab === index) {
      setOpenSub(!openSub);
    } else {
      setActiveTab(index);
      setOpenSub(true);
    }
  };

  return (
    <div className="sidebar">
      <ul className="menu">

        {/* TRANG CHỦ */}
        {/* <li>
          <Link to="/" className={`menu-btn ${activeTab === 0 ? "active" : ""}`}
            onClick={() => setActiveTab(0)}>
            <FaHome className="icon" />
            <span>Trang Chủ</span>
          </Link>
        </li> */}

        {/* QUẢN LÝ BANNER */}
        <li>
          <div
            className={`menu-btn ${activeTab === 1 && openSub ? "active" : ""}`}
            onClick={() => toggleSubmenu(1)}
          >
            <PiFlagBannerFill className="icon" />
            <span>Quản Lý Banner</span>
            <FaAngleRight className={`arrow ${activeTab === 1 && openSub ? "rotate" : ""}`} />
          </div>

          {activeTab === 1 && openSub && (
            <ul className="submenu">
              <li><Link to="/banner">Danh sách banner</Link></li>
              <li><Link to="/banner/add">Thêm Banner</Link></li>
            </ul>
          )}
        </li>

        {/* --- PHẦN MỚI THÊM: QUẢN LÝ SẢN PHẨM (Index 15) --- */}
        <li>
          <div
            className={`menu-btn ${activeTab === 15 && openSub ? "active" : ""}`}
            onClick={() => toggleSubmenu(15)}
          >
            <FaBoxOpen className="icon" />
            <span>Quản Lý Sản Phẩm</span>
            <FaAngleRight className={`arrow ${activeTab === 15 && openSub ? "rotate" : ""}`} />
          </div>

          {activeTab === 15 && openSub && (
            <ul className="submenu">
              <li><Link to="/products/list">Danh sách sản phẩm</Link></li>
              <li><Link to="/admin/group-types">Quản Lý Loại Nhóm</Link></li>
              <li><Link to="/admin/item-types">Quản Lý Loại Thông Số</Link></li>
              <li><Link to="/admin/comparison">Quản Lý So Sánh</Link></li>
              {/* Bạn có thể thêm link thêm sản phẩm nếu cần */}
              {/* <li><Link to="/products/add">Thêm sản phẩm</Link></li> */}
            </ul>
          )}
        </li>
        {/* -------------------------------------------------- */}

        {/* QUẢN LÝ DANH MỤC (Đang ẩn) */}
        {/* <li>
          <div
            className={`menu-btn ${activeTab === 2 && openSub ? "active" : ""}`}
            onClick={() => toggleSubmenu(2)}
          >
            <BiSolidCategoryAlt className="icon" />
            <span>Quản Lý Danh Mục</span>
            <FaAngleRight className={`arrow ${activeTab === 2 && openSub ? "rotate" : ""}`} />
          </div>
          ...
        </li> */}

        {/* QUẢN LÝ LĨNH VỰC */}
        <li>
          <div
            className={`menu-btn ${activeTab === 3 && openSub ? "active" : ""}`}
            onClick={() => toggleSubmenu(3)}
          >
            <FaIndustry className="icon" />
            <span>Quản Lý Lĩnh Vực</span>
            <FaAngleRight className={`arrow ${activeTab === 3 && openSub ? "rotate" : ""}`} />
          </div>

          {activeTab === 3 && openSub && (
            <ul className="submenu">
              <li><Link to="/industries/list">Danh sách lĩnh vực</Link></li>
              <li><Link to="/industries/add">Thêm lĩnh vực</Link></li>
            </ul>
          )}
        </li>

        {/* QUẢN LÝ NGHIÊN CỨU */}
        <li>
          <div className={`menu-btn ${activeTab === 4 && openSub ? "active" : ""}`} onClick={() => toggleSubmenu(4)}>
            <GiArchiveResearch className="icon" />
            <span>Quản Lý Nghiên Cứu</span>
            <FaAngleRight className={`arrow ${activeTab === 4 && openSub ? "rotate" : ""}`} />
          </div>
          {activeTab === 4 && openSub && (<ul className="submenu"><li><Link to="/">Danh sách nghiên cứu</Link></li></ul>)}
        </li>

        {/* QUẢN LÝ TIN TỨC */}
        <li>
          <div className={`menu-btn ${activeTab === 5 && openSub ? "active" : ""}`} onClick={() => toggleSubmenu(5)}>
            <IoNewspaper className="icon" />
            <span>Quản Lý Tin Tức</span>
            <FaAngleRight className={`arrow ${activeTab === 5 && openSub ? "rotate" : ""}`} />
          </div>
          {activeTab === 5 && openSub && (
            <ul className="submenu">
              <li><Link to="/news">Danh sách tin tức</Link></li>
              <li><Link to="/news-categories">Danh mục tin tức</Link></li>
            </ul>
          )}
        </li>

        {/* QUẢN LÝ BLOG */}
        <li>
          <div className={`menu-btn ${activeTab === 16 && openSub ? "active" : ""}`} onClick={() => toggleSubmenu(16)}>
            <IoNewspaper className="icon" />
            <span>Quản Lý Blog</span>
            <FaAngleRight className={`arrow ${activeTab === 16 && openSub ? "rotate" : ""}`} />
          </div>
          {activeTab === 16 && openSub && (
            <ul className="submenu">
              <li><Link to="/blogs">Danh sách blog</Link></li>
              <li><Link to="/blog-categories">Danh mục blog</Link></li>
            </ul>
          )}
        </li>

        {/* USER STORES */}
        <li>
          <div className={`menu-btn ${activeTab === 17 && openSub ? "active" : ""}`} onClick={() => toggleSubmenu(17)}>
            <FaUserShield className="icon" />
            <span>Quản Lý User Stories</span>
            <FaAngleRight className={`arrow ${activeTab === 17 && openSub ? "rotate" : ""}`} />
          </div>
          {activeTab === 17 && openSub && (
            <ul className="submenu">
              <li><Link to="/user-stores">Danh sách user stories</Link></li>
              <li><Link to="/user-store-categories">Danh mục User Stores</Link></li>
            </ul>
          )}
        </li>

        {/* LEARNING CENTER */}
        <li>
          <div className={`menu-btn ${activeTab === 18 && openSub ? "active" : ""}`} onClick={() => toggleSubmenu(18)}>
            <GiArchiveResearch className="icon" />
            <span>Quản Lý Learning Center</span>
            <FaAngleRight className={`arrow ${activeTab === 18 && openSub ? "rotate" : ""}`} />
          </div>
          {activeTab === 18 && openSub && (
            <ul className="submenu">
              <li><Link to="/learning-centers">Danh sách learning centers</Link></li>
              <li><Link to="/learning-center-categories">Danh mục Learning Center</Link></li>
            </ul>
          )}
        </li>

        {/* KHÁM PHÁ */}
        <li>
          <div className={`menu-btn ${activeTab === 6 && openSub ? "active" : ""}`} onClick={() => toggleSubmenu(6)}>
            <FaWpexplorer className="icon" />
            <span>Quản Lý Khám Phá</span>
            <FaAngleRight className={`arrow ${activeTab === 6 && openSub ? "rotate" : ""}`} />
          </div>
          {activeTab === 6 && openSub && (<ul className="submenu"><li><Link to="/">Danh sách khám phá</Link></li></ul>)}
        </li>

        {/* HỖ TRỢ */}
        <li>
          <div className={`menu-btn ${activeTab === 7 && openSub ? "active" : ""}`} onClick={() => toggleSubmenu(7)}>
            <MdAdminPanelSettings className="icon" />
            <span>Quản Lý Hỗ Trợ</span>
            <FaAngleRight className={`arrow ${activeTab === 7 && openSub ? "rotate" : ""}`} />
          </div>
          {activeTab === 7 && openSub && (<ul className="submenu"><li><Link to="/">Danh sách các hỗ trợ</Link></li></ul>)}
        </li>

        {/* SỰ KIỆN */}
        <li>
          <div className={`menu-btn ${activeTab === 8 && openSub ? "active" : ""}`} onClick={() => toggleSubmenu(8)}>
            <BsCalendar2EventFill className="icon" />
            <span>Quản Lý Sự Kiện</span>
            <FaAngleRight className={`arrow ${activeTab === 8 && openSub ? "rotate" : ""}`} />
          </div>
          {activeTab === 8 && openSub && (
            <ul className="submenu">
              <li><Link to="/events">Danh sách sự kiện</Link></li>
              <li><Link to="/events/add">Thêm sự kiện</Link></li>
            </ul>
          )}
        </li>

        {/* CHÍNH SÁCH */}
        <li>
          <div className={`menu-btn ${activeTab === 9 && openSub ? "active" : ""}`} onClick={() => toggleSubmenu(9)}>
            <FaUserShield className="icon" />
            <span>Quản Lý Chính Sách</span>
            <FaAngleRight className={`arrow ${activeTab === 9 && openSub ? "rotate" : ""}`} />
          </div>
          {activeTab === 9 && openSub && (<ul className="submenu">
            <li><Link to="/">Các chính sách</Link></li>
          </ul>)}
        </li>

        {/* BẢO MẬT DỮ LIỆU */}
        <li>
          <div className={`menu-btn ${activeTab === 10 && openSub ? "active" : ""}`} onClick={() => toggleSubmenu(10)}>
            <BsDatabaseFillLock className="icon" />
            <span>Quản Lý Bảo Mật DL</span>
            <FaAngleRight className={`arrow ${activeTab === 10 && openSub ? "rotate" : ""}`} />
          </div>
          {activeTab === 10 && openSub && (<ul className="submenu"><li><Link to="/">Các chính sách</Link></li></ul>)}
        </li>

        {/* HỆ SINH THÁI */}
        <li>
          <div className={`menu-btn ${activeTab === 11 && openSub ? "active" : ""}`} onClick={() => toggleSubmenu(11)}>
            <MdEco className="icon" />
            <span>Quản Lý Hệ Sinh Thái</span>
            <FaAngleRight className={`arrow ${activeTab === 11 && openSub ? "rotate" : ""}`} />
          </div>
          {activeTab === 11 && openSub && (<ul className="submenu">
            <li><Link to="/ecosystem">Danh sách HS Thái</Link></li>
            <li><Link to="/ecosystem/add">Thêm HS Thái</Link></li>
          </ul>)}
        </li>

        {/* Liên Hệ */}
        <li>
          <div className={`menu-btn ${activeTab === 12 && openSub ? "active" : ""}`} onClick={() => toggleSubmenu(12)}>
            <FaPhone className="icon" />
            <span>Liên hệ</span>
            <FaAngleRight className={`arrow ${activeTab === 12 && openSub ? "rotate" : ""}`} />
          </div>
          {activeTab === 12 && openSub && (<ul className="submenu"><li><Link to="/">Các liên hệ</Link></li></ul>)}
        </li>

        {/* Yêu Cầu Dịch Vụ */}
        <li>
          <div className={`menu-btn ${activeTab === 13 && openSub ? "active" : ""}`} onClick={() => toggleSubmenu(13)}>
            <GrServices className="icon" />
            <span>Yêu Cầu Dịch Vụ</span>
            <FaAngleRight className={`arrow ${activeTab === 13 && openSub ? "rotate" : ""}`} />
          </div>
          {activeTab === 13 && openSub && (<ul className="submenu"><li><Link to="/">Các dịch vụ</Link></li></ul>)}
        </li>

        {/* FOOTER */}
        <li>
          <div className={`menu-btn ${activeTab === 14 && openSub ? "active" : ""}`} onClick={() => toggleSubmenu(14)}>
            <IoTextSharp className="icon" />
            <span>Quản Lý Footer</span>
            <FaAngleRight className={`arrow ${activeTab === 14 && openSub ? "rotate" : ""}`} />
          </div>
          {activeTab === 14 && openSub && (<ul className="submenu"><li><Link to="/">Danh sách footer</Link></li></ul>)}
        </li>

        <li className="logout-btn">
          <div className="menu-btn logout-btn" onClick={handleLogout}>
            <FiLogOut className="icon" />
            <span>Đăng Xuất</span>
          </div>
        </li>
      </ul>
    </div>
  );
};

export default Sidebar;