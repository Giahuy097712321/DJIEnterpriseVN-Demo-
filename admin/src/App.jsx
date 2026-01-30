import { Routes, Route } from "react-router-dom";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

import Header from "./components/Header/header";
import Sidebar from "./components/SideBar/sidebar";

// Banner
import BannerList from "./pages/Banner/listBanner"
import AddBanner from "./pages/Banner/banner";

// Danh mục
import ListCategories from "./pages/Categories/listCategories";
import FirstListCategories from "./pages/Categories/1stCategories/FirstCategories";
import ListCategoriesLevel2 from "./pages/Categories/2ndCategories/2ndCategories";
import ListCategoriesLevel3 from "./pages/Categories/3rdCategories/3rdCategories";
import ListCategoriesLevel4 from "./pages/Categories/4thCategories/4thCategories";

// Đăng nhập
import Login from "./pages/Login/login";

// Tin tức
import AddNews from "./pages/News/addNews";

// Lĩnh vực (Ngành nghề)
import AddIndustries from "./pages/Industries/addIndustries";
import ListIndustries from "./pages/Industries/ListIndustries"; // <--- 1. BỔ SUNG IMPORT NÀY

// CSS
import "./App.css";

function App() {
  return (
    <>
      <ToastContainer
        position="bottom-right"
        autoClose={1500}
        newestOnTop
        pauseOnHover
      />

      <Routes>
        <Route path="/login" element={<Login />} />

        <Route
          path="/*"
          element={
            <>
              <Header />

              <div className="layout">
                <Sidebar />

                <div className="content">
                  <Routes>
                    <Route path="/" element={<h1>Dashboard</h1>} />

                    <Route path="/banner" element={<BannerList />} />
                    <Route path="/banner/add" element={<AddBanner />} />

                    <Route
                      path="/categories"
                      element={<ListCategories />}
                    />
                    <Route
                      path="/categories/level-1"
                      element={<FirstListCategories />}
                    />

                    <Route
                      path="/categories/level-2"
                      element={<ListCategoriesLevel2 />}
                    />

                    <Route
                      path="/categories/level-3"
                      element={<ListCategoriesLevel3 />}
                    />

                    <Route
                      path="/categories/level-4"
                      element={<ListCategoriesLevel4 />}
                    />

                    <Route path="/news/add-news" element={<AddNews />} />

                    {/* --- ROUTE CHO LĨNH VỰC --- */}
                    <Route path="/industries/add" element={<AddIndustries />} />
                    <Route path="/industries/list" element={<ListIndustries />} /> {/* <--- 2. BỔ SUNG ROUTE NÀY */}

                  </Routes>
                </div>
              </div>
            </>
          }
        />
      </Routes>
    </>
  );
}

export default App;