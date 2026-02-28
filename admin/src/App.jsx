import { Routes, Route, Navigate } from "react-router-dom";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

// Layout Components
import Header from "./components/Header/header";
import Sidebar from "./components/SideBar/sidebar";

// --- PAGES IMPORT ---
import Login from "./pages/Login/login";

// Banner & Categories
import BannerList from "./pages/Banner/listBanner";
import AddBanner from "./pages/Banner/banner";
import ListCategories from "./pages/Categories/listCategories";
import FirstListCategories from "./pages/Categories/1stCategories/FirstCategories";
import ListCategoriesLevel2 from "./pages/Categories/2ndCategories/2ndCategories";
import ListCategoriesLevel3 from "./pages/Categories/3rdCategories/3rdCategories";
import ListCategoriesLevel4 from "./pages/Categories/4thCategories/4thCategories";

// Insights (News, News Categories, Blog, Blog Categories)
import NewsList from "./pages/Insights/News/listNews";
import AddEditNews from "./pages/Insights/News/addEditNews";
import NewsCategoriesList from "./pages/Insights/NewsCategories/listNewsCategories";
import AddEditNewsCategory from "./pages/Insights/NewsCategories/addEditNewsCategory";
import BlogList from "./pages/Insights/Blog/listBlog";
import AddEditBlog from "./pages/Insights/Blog/addEditBlog";
import BlogCategoriesList from "./pages/Insights/BlogCategories/listBlogCategories";
import AddEditBlogCategory from "./pages/Insights/BlogCategories/addEditBlogCategory";
import ListUserStores from "./pages/Insights/UserStores/listUserStores";
import AddEditUserStore from "./pages/Insights/UserStores/addEditUserStore";
import ListLearningCenters from "./pages/Insights/LearningCenter/listLearningCenters";
import AddEditLearningCenter from "./pages/Insights/LearningCenter/addEditLearningCenter";
// User Store & Learning Center Categories
import UserStoreCategoriesList from "./pages/Insights/UserStoreCategories/listUserStoreCategories";
import AddEditUserStoreCategory from "./pages/Insights/UserStoreCategories/addEditUserStoreCategory";
import LearningCenterCategoriesList from "./pages/Insights/LearningCenterCategories/listLearningCenterCategories";
import AddEditLearningCenterCategory from "./pages/Insights/LearningCenterCategories/addEditLearningCenterCategory";
// Industries
import AddIndustries from "./pages/Industries/addIndustries";
import ListIndustries from "./pages/Industries/ListIndustries";
import AdminApplicationDetail from "./pages/applicationsDetails/AdminApplicationDetail";

// Ecosystem & Events
import EcosystemList from "./pages/Ecosystem/ecosystemList";
import AddEcosystem from "./pages/Ecosystem/addEcosystem";
import EventsList from "./pages/Events/listEvents";
import AddEditEvents from "./pages/Events/addEditEvents";

// --- PRODUCTS MANAGEMENT ---
import ListProducts from "./pages/productsManager/ListProducts";
import ProductBuilder from "./pages/productsManager/ProductBuilder";
import SpecsManager from "./pages/productsManager/SpecsManager";
import GroupTypesManager from "./pages/productsManager/GroupTypesManager";
import SpecItemTypesManager from "./pages/productsManager/SpecItemTypesManager";
import ComparisonManager from "./pages/productsManager/ComparisonManager";
import NavbarManager from "./pages/productsManager/NavbarManager";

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

            {/* Banner & Categories */}
            <Route path="/banner" element={<BannerList />} />
            <Route path="/banner/add" element={<AddBanner />} />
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

            {/* Insights */}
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
            <Route path="/blogs" element={<BlogList />} />
            <Route path="/blogs/add" element={<AddEditBlog />} />
            <Route
              path="/blogs/edit/:id"
              element={<AddEditBlog isEdit={true} />}
            />
            <Route path="/blog-categories" element={<BlogCategoriesList />} />
            <Route
              path="/blog-categories/add"
              element={<AddEditBlogCategory />}
            />
            <Route
              path="/blog-categories/edit/:id"
              element={<AddEditBlogCategory isEdit={true} />}
            />

            {/* User Store & Learning Center Categories */}
            <Route path="/user-store-categories" element={<UserStoreCategoriesList />} />
            <Route
              path="/user-store-categories/add"
              element={<AddEditUserStoreCategory />}
            />
            <Route
              path="/user-store-categories/edit/:id"
              element={<AddEditUserStoreCategory />}
            />
            <Route path="/learning-center-categories" element={<LearningCenterCategoriesList />} />
            <Route
              path="/learning-center-categories/add"
              element={<AddEditLearningCenterCategory />}
            />
            <Route
              path="/learning-center-categories/edit/:id"
              element={<AddEditLearningCenterCategory />}
            />

            {/* Industries */}
            <Route path="/industries/list" element={<ListIndustries />} />
            <Route path="/industries/add" element={<AddIndustries />} />
            <Route
              path="/industries/details/:subSlug"
              element={<AdminApplicationDetail />}
            />

            {/* Ecosystem & Events */}
            <Route path="/ecosystem" element={<EcosystemList />} />
            <Route path="/ecosystem/add" element={<AddEcosystem />} />
            <Route path="/events" element={<EventsList />} />
            <Route path="/events/add" element={<AddEditEvents />} />
            <Route
              path="/events/edit/:id"
              element={<AddEditEvents isEdit={true} />}
            />

            {/* User Stores & Learning Center */}
            <Route path="/user-stores" element={<ListUserStores />} />
            <Route path="/user-stores/add" element={<AddEditUserStore />} />
            <Route
              path="/user-stores/edit/:id"
              element={<AddEditUserStore isEdit={true} />}
            />
            <Route path="/learning-centers" element={<ListLearningCenters />} />
            <Route
              path="/learning-centers/add"
              element={<AddEditLearningCenter />}
            />
            <Route
              path="/learning-centers/edit/:id"
              element={<AddEditLearningCenter isEdit={true} />}
            />

            {/* Product Management */}
            <Route path="/products/list" element={<ListProducts />} />
            <Route
              path="/admin/builder/:productId"
              element={<ProductBuilder />}
            />
            <Route
              path="/admin/specs/:productId"
              element={<SpecsManager />}
            />
            <Route
              path="/admin/group-types"
              element={<GroupTypesManager />}
            />
            <Route
              path="/admin/item-types"
              element={<SpecItemTypesManager />}
            />
            <Route
              path="/admin/comparison"
              element={<ComparisonManager />}
            />
            <Route
              path="/admin/navbar/:productId"
              element={<NavbarManager />}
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
      <ToastContainer position="top-right" autoClose={1500} />
      <Routes>
        <Route path="/" element={<Navigate to="/login" replace />} />
        <Route path="/login" element={<Login />} />
        <Route path="/*" element={<Layout />} />
      </Routes>
    </>
  );
}

export default App;
