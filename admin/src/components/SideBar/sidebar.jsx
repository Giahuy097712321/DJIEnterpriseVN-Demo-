import { useState } from "react";
import { Link } from "react-router-dom";
import { FaHome } from "react-icons/fa";
import { FaAngleRight } from "react-icons/fa";
import { FaIndustry } from "react-icons/fa";
import { IoNavigate } from "react-icons/io5";
import { IoNewspaper } from "react-icons/io5";
import { GiArchiveResearch } from "react-icons/gi";
import { FaWpexplorer } from "react-icons/fa";
import { MdFestival } from "react-icons/md";
import { MdAdminPanelSettings } from "react-icons/md";

import "./sidebar.css";


const Sidebar = () => {
  const [activeTab, setActiveTab] = useState(null);
  const [openSub, setOpenSub] = useState(false);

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
        <li>
          <Link to="/" className={`menu-btn ${activeTab === 0 ? "active" : ""}`}
            onClick={() => setActiveTab(0)}>
            <FaHome className="icon" />
            <span>Trang Chủ</span>
          </Link>
        </li>

        {/* QUẢN LÝ SẢN PHẨM */}
        <li>
          <div
            className={`menu-btn ${activeTab === 1 && openSub ? "active" : ""}`}
            onClick={() => toggleSubmenu(1)}
          >
            <IoNavigate className="icon" />
            <span>Quản Lý Nav Bar</span>
            <FaAngleRight className={`arrow ${activeTab === 1 && openSub ? "rotate" : ""}`} />
          </div>

          {activeTab === 1 && openSub && (
            <ul className="submenu">
              <li><Link to="/">Danh sách Nav chính</Link></li>
              <li><Link to="/">Danh sách Nav cấp 1</Link></li>
              <li><Link to="/">Danh sách Nav cấp 2</Link></li>
              <li><Link to="/">Danh sách Nav cấp 3</Link></li>
            </ul>
          )}
        </li>

        {/* QUẢN LÝ DANH MỤC */}
        <li>
          <div
            className={`menu-btn ${activeTab === 2 && openSub ? "active" : ""}`}
            onClick={() => toggleSubmenu(2)}
          >
            <FaIndustry className="icon" />
            <span>Quản Lý Lĩnh Vực</span>
            <FaAngleRight className={`arrow ${activeTab === 2 && openSub ? "rotate" : ""}`} />
          </div>

          {activeTab === 2 && openSub && (
            <ul className="submenu">
              <li><Link to="/">Danh sách lĩnh vực</Link></li> 
              <li><Link to="/industries/add">Thêm lĩnh vực</Link></li>
              <li><Link to="/industries/add">Thêm chi tiết lĩnh vực</Link></li>
            </ul>
          )}
        </li>

        {/* QUẢN LÝ NGHIÊN CỨU ĐIỂN HÌNH */}
        <li>
          <div
            className={`menu-btn ${activeTab === 3 && openSub ? "active" : ""}`}
            onClick={() => toggleSubmenu(3)}
          >
            <GiArchiveResearch className="icon" />
            <span>Quản Lý Nghiên Cứu</span>
            <FaAngleRight className={`arrow ${activeTab === 3 && openSub ? "rotate" : ""}`} />
          </div>

          {activeTab === 3 && openSub && (
            <ul className="submenu">
              <li><Link to="/">Danh sách nghiên cứu</Link></li>
            </ul>
          )}
        </li>

        {/* QUẢN LÝ TIN TỨC */}
        <li>
          <div
            className={`menu-btn ${activeTab === 4 && openSub ? "active" : ""}`}
            onClick={() => toggleSubmenu(4)}
          >
            <IoNewspaper className="icon" />
            <span>Quản Lý Tin Tức</span>
            <FaAngleRight className={`arrow ${activeTab === 4 && openSub ? "rotate" : ""}`} />
          </div>

          {activeTab === 4 && openSub && (
            <ul className="submenu">
              <li><Link to="/">Danh sách tin tức</Link></li>
              <li><Link to="/news/add-news">Thêm tin tức</Link></li>
              <li><Link to="/news/add-news">Thêm chi tiết tin tức</Link></li>
            </ul>
          )}
        </li>

        {/* QUẢN LÝ TIN TỨC */}
        <li>
          <div
            className={`menu-btn ${activeTab === 5 && openSub ? "active" : ""}`}
            onClick={() => toggleSubmenu(5)}
          >
            <FaWpexplorer className="icon" />
            <span>Quản Lý Khám Phá</span>
            <FaAngleRight className={`arrow ${activeTab === 5 && openSub ? "rotate" : ""}`} />
          </div>

          {activeTab === 5 && openSub && (
            <ul className="submenu">
              <li><Link to="/">Danh sách khám phá</Link></li>
            </ul>
          )}
        </li>
        {/* QUẢN LÝ HỖ TRỢ */}
        <li>
          <div
            className={`menu-btn ${activeTab === 6 && openSub ? "active" : ""}`}
            onClick={() => toggleSubmenu(6)}
          >
            <MdAdminPanelSettings className="icon" />
            <span>Quản Lý Hỗ Trợ</span>
            <FaAngleRight className={`arrow ${activeTab === 6 && openSub ? "rotate" : ""}`} />
          </div>

          {activeTab === 6 && openSub && (
            <ul className="submenu">
              <li><Link to="/">Danh sách các hỗ trợ</Link></li>
            </ul>
          )}
        </li>
        {/* QUẢN LÝ SỰ KIỆN */}
        <li>
          <div
            className={`menu-btn ${activeTab === 7 && openSub ? "active" : ""}`}
            onClick={() => toggleSubmenu(7)}
          >
            <MdFestival className="icon" />
            <span>Quản Lý Sự Kiện</span>
            <FaAngleRight className={`arrow ${activeTab === 7 && openSub ? "rotate" : ""}`} />
          </div>

          {activeTab === 7 && openSub && (
            <ul className="submenu">
              <li><Link to="/">Danh sách sự kiện</Link></li>
            </ul>
          )}
        </li>

      </ul>
    </div>
  );
};

export default Sidebar;
