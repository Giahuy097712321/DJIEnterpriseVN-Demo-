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
