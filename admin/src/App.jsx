import { Routes, Route, Navigate } from "react-router-dom";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

// Layout Components
import Header from "./components/Header/header";
import Sidebar from "./components/SideBar/sidebar";

// --- PAGES IMPORT ---
import Login from "./pages/Login/login";

// Banner
import BannerList from "./pages/Banner/listBanner";
import AddBanner from "./pages/Banner/banner";

// Categories
import ListCategories from "./pages/Categories/listCategories";
import FirstListCategories from "./pages/Categories/1stCategories/FirstCategories";
import ListCategoriesLevel2 from "./pages/Categories/2ndCategories/2ndCategories";
import ListCategoriesLevel3 from "./pages/Categories/3rdCategories/3rdCategories";
import ListCategoriesLevel4 from "./pages/Categories/4thCategories/4thCategories";

// News
import NewsList from "./pages/Insights/News/listNews";
import AddEditNews from "./pages/Insights/News/addEditNews";
import NewsCategoriesList from "./pages/Insights/NewsCategories/listNewsCategories";
import AddEditNewsCategory from "./pages/Insights/NewsCategories/addEditNewsCategory";

// Industries
import AddIndustries from "./pages/Industries/addIndustries";
import ListIndustries from "./pages/Industries/ListIndustries";
import AdminApplicationDetail from "./pages/applicationsDetails/AdminApplicationDetail";

// Ecosystem
import EcosystemList from "./pages/Ecosystem/ecosystemList";
import AddEcosystem from "./pages/Ecosystem/addEcosystem";

// Events
import EventsList from "./pages/Events/listEvents";
import AddEditEvents from "./pages/Events/addEditEvents";

// Blog Management
import BlogList from "./pages/Insights/Blog/listBlog";
import AddEditBlog from "./pages/Insights/Blog/addEditBlog";

// User Stores Management
import ListUserStores from "./pages/UserStores/listUserStores";
import AddEditUserStore from "./pages/UserStores/addEditUserStore";

// Learning Center Management
import ListLearningCenters from "./pages/LearningCenter/listLearningCenters";
import AddEditLearningCenter from "./pages/LearningCenter/addEditLearningCenter";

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

            {/* Banner Routes */}
            <Route path="/banner" element={<BannerList />} />
            <Route path="/banner/add" element={<AddBanner />} />

            {/* Categories Routes */}
            <Route path="/categories" element={<ListCategories />} />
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

            {/* News Routes */}
            <Route path="/news" element={<NewsList />} />
            <Route path="/news/add" element={<AddEditNews />} />
            <Route
              path="/news/edit/:id"
              element={<AddEditNews isEdit={true} />}
            />

            <Route path="/news-categories" element={<NewsCategoriesList />} />
            <Route
              path="/news-categories/add"
              element={<AddEditNewsCategory />}
            />
            <Route
              path="/news-categories/edit/:id"
              element={<AddEditNewsCategory isEdit={true} />}
            />

            {/* Industries Routes */}
            <Route path="/industries/list" element={<ListIndustries />} />
            <Route path="/industries/add" element={<AddIndustries />} />
            <Route
              path="/industries/details/:subSlug"
              element={<AdminApplicationDetail />}
            />

            {/* Ecosystem Routes */}
            <Route path="/ecosystem" element={<EcosystemList />} />
            <Route path="/ecosystem/add" element={<AddEcosystem />} />

            {/* Events Routes */}
            <Route path="/events/list" element={<EventsList />} />
            <Route path="/events/add" element={<AddEditEvents />} />
            <Route
              path="/events/edit/:id"
              element={<AddEditEvents isEdit={true} />}
            />

            {/* Blog Management */}
            <Route path="/blogs" element={<BlogList />} />
            <Route path="/blogs/add" element={<AddEditBlog />} />
            <Route
              path="/blogs/edit/:id"
              element={<AddEditBlog isEdit={true} />}
            />

            {/* User Stores Management */}
            <Route path="/user-stores" element={<ListUserStores />} />
            <Route path="/user-stores/add" element={<AddEditUserStore />} />
            <Route
              path="/user-stores/edit/:id"
              element={<AddEditUserStore isEdit={true} />}
            />

            {/* Learning Center Management */}
            <Route path="/learning-centers" element={<ListLearningCenters />} />
            <Route path="/learning-centers/add" element={<AddEditLearningCenter />} />
            <Route
              path="/learning-centers/edit/:id"
              element={<AddEditLearningCenter isEdit={true} />}
            />

            {/* --- [BỔ SUNG] 2. Thêm Route cho danh sách sản phẩm --- */}
            <Route path="/products/list" element={<ListProducts />} />

            {/* 2. Trang Builder (Kéo thả thiết kế) */}
            {/* :productId là tham số động, dùng useParams() trong ProductBuilder để lấy */}
            <Route
              path="/admin/builder/:productId"
              element={<ProductBuilder />}
            />
          </Routes>
        </div>
      </div>
    </>
  );
}

function App() {
  return (
    <>
      {/* Thông báo Toast hiển thị toàn cục */}
      <ToastContainer position="top-right" autoClose={1500} />

      <Routes>
        {/* Redirect root về Login */}
        <Route path="/" element={<Navigate to="/login" replace />} />

        {/* Trang Login (Không có Header/Sidebar) */}
        <Route path="/login" element={<Login />} />

        {/* Các trang chức năng (Có Header/Sidebar) */}
        <Route path="/*" element={<Layout />} />
      </Routes>
    </>
  );
}

export default App;
