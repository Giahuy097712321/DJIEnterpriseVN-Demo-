import { Routes, Route, Navigate } from "react-router-dom";
import { ToastContainer } from "react-toastify";
import Header from "./components/Header/header";
import Sidebar from "./components/SideBar/sidebar";
import ListProducts from "./pages/productsManager/ListProducts";
import ProductBuilder from "./pages/productsManager/ProductBuilder"; // [QUAN TRỌNG]
import AdminApplicationDetail from "./pages/applicationsDetails/AdminApplicationDetail";
import Login from "./pages/Login/login";

function Layout() {
  return (
    <>
      <Header />
      <div className="layout">
        <Sidebar />
        <div className="content">
          <Routes>
            <Route path="/" element={<h1>Dashboard</h1>} />

            <Route path="/banner" element={<BannerList />} />
            <Route path="/banner/add" element={<AddBanner />} />

            <Route path="/categories" element={<ListCategories />} />
            <Route path="/categories/level-1" element={<FirstListCategories />} />
            <Route path="/categories/level-2" element={<ListCategoriesLevel2 />} />
            <Route path="/categories/level-3" element={<ListCategoriesLevel3 />} />
            <Route path="/categories/level-4" element={<ListCategoriesLevel4 />} />

            <Route path="/news" element={<NewsList />} />
            <Route path="/news/add" element={<AddNews />} />

            <Route path="/news-categories" element={<NewsCategoriesList />} />
            <Route path="/news-categories/add" element={<NewsCategory />} />
            <Route path="/news-categories/edit/:id" element={<NewsCategory isEdit={true} />} />

            <Route path="/industries/add" element={<AddIndustries />} />
            <Route path="/industries/list" element={<ListIndustries />} />
            
            <Route path="/ecosystem" element={<EcosystemList />} />
            <Route path="/ecosystem/add" element={<AddEcosystem />} />

            {/* Events Management */}
            <Route path="/events/list" element={<EventsList />} />
            <Route path="/events/add" element={<AddEditEvents />} />
            <Route path="/events/edit/:id" element={<AddEditEvents isEdit={true} />} />

            {/* --- [BỔ SUNG] 2. Thêm Route cho danh sách sản phẩm --- */}
            <Route path="/products/list" element={<ListProducts />} />

            {/* --- ROUTE CHO PAGE BUILDER --- */}
            <Route
              path="/admin/builder/:productId"
              element={<ProductBuilder />}
            />

            <Route
              path="/industries/details/:subSlug"
              element={<AdminApplicationDetail />}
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
