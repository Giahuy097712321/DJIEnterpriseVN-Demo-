import { Routes, Route, Navigate } from "react-router-dom";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import ScrollToTop from "./ScrollToTop";

import Header from "./components/Header/header";
import Sidebar from "./components/SideBar/sidebar";

// --- PAGES IMPORT ---
import Login from "./pages/Login/login";

// 1. Banner
import BannerList from "./pages/Banner/listBanner";
import AddBanner from "./pages/Banner/banner";

// 2. Categories
import ListCategories from "./pages/Categories/listCategories";
// import FirstListCategories from "./pages/Categories/1stCategories/FirstCategories";
// import ListCategoriesLevel2 from "./pages/Categories/2ndCategories/2ndCategories";
// import ListCategoriesLevel3 from "./pages/Categories/3rdCategories/3rdCategories";
// import ListCategoriesLevel4 from "./pages/Categories/4thCategories/4thCategories";

// 3. News
import NewsList from "./pages/News/listNews";
import AddNews from "./pages/News/addNews"; // Đã sửa đường dẫn từ ./news thành ./addNews
// import NewsCategoriesList from "./pages/NewsCategories/listNewsCategories";
// import NewsCategory from "./pages/NewsCategories/newsCategory";

// 4. Industries
import AddIndustries from "./pages/Industries/addIndustries";
import ListIndustries from "./pages/Industries/ListIndustries";

// 5. Products
import ListProducts from "./pages/productsManager/ListProducts";
import ProductBuilder from "./pages/productsManager/ProductBuilder"; // Import trình dựng trang

// 6. Ecosystem
import EcosystemList from "./pages/Ecosystem/ecosystemList";
// import AddEcosystem from "./pages/Ecosystem/AddEcosystem";

// 7. Applications / Details
import ApplicationDetail from "./applicationDetail";

// 8. Events
// import EventsList from "./pages/Events/listEvents";
// import AddEditEvents from "./pages/Events/addEditEvents";

import "./App.css";

function Layout() {
  return (
    <>
      <Header />
      <div className="layout">
        <Sidebar />
        <div className="content">
          <Routes>
            <Route path="/" element={<h1>Dashboard</h1>} />

            {/* --- BANNER --- */}
            <Route path="/banner" element={<BannerList />} />
            <Route path="/banner/add" element={<AddBanner />} />

            {/* --- CATEGORIES --- */}
            <Route path="/categories" element={<ListCategories />} />
            {/* <Route path="/categories/level-1" element={<FirstListCategories />} />
            <Route path="/categories/level-2" element={<ListCategoriesLevel2 />} />
            <Route path="/categories/level-3" element={<ListCategoriesLevel3 />} />
            <Route path="/categories/level-4" element={<ListCategoriesLevel4 />} /> */}

            {/* --- NEWS --- */}
            <Route path="/news" element={<NewsList />} />
            <Route path="/news/add" element={<AddNews />} />
            <Route path="/news/edit/:id" element={<AddNews isEdit={true} />} />

            {/* <Route path="/news-categories" element={<NewsCategoriesList />} />
            <Route path="/news-categories/add" element={<NewsCategory />} />
            <Route path="/news-categories/edit/:id" element={<NewsCategory isEdit={true} />} /> */}

            {/* --- INDUSTRIES --- */}
            <Route path="/industries/list" element={<ListIndustries />} />
            <Route path="/industries/add" element={<AddIndustries />} />

            {/* --- ECOSYSTEM --- */}
            <Route path="/ecosystem" element={<EcosystemList />} />
            {/* <Route path="/ecosystem/add" element={<AddEcosystem />} /> */}

            {/* --- EVENTS --- */}
            {/* <Route path="/events/list" element={<EventsList />} />
            <Route path="/events/add" element={<AddEditEvents />} />
            <Route path="/events/edit/:id" element={<AddEditEvents isEdit={true} />} /> */}

            {/* --- PRODUCTS --- */}
            <Route path="/products/list" element={<ListProducts />} />

            {/* --- [MỚI] 2. Thêm Route cho trang chỉnh sửa chi tiết --- */}
            {/* :subSlug là tham số động để API biết cần lấy dữ liệu nào */}
            <Route path="/industries/details/:subSlug" element={<ApplicationDetail />} />
            
            <Route path="/admin/builder/:productId" element={<ProductBuilder />} />
            
          </Routes>
        </div>
      </div>
    </>
  );
}

function App() {
  return (
    <>
      {/* Thông báo trên đầu trang */}

      <ScrollToTop />
      <ToastContainer position="top-right" autoClose={1500} />

      <Routes>
        {/* mở web lần đầu */}
        <Route path="/" element={<Navigate to="/login" replace />} />

        <Route path="/login" element={<Login />} />

        {/* sau khi login thì vào layout */}
        <Route path="/*" element={<Layout />} />
      </Routes>
    </>
  );
}

export default App;
