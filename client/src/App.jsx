import React from 'react';
import { BrowserRouter as Router, Routes, Route, useLocation } from 'react-router-dom'; // Thêm useLocation
import ScrollToTop from "./components/ScrollToTop/ScrollToTop";

// --- 1. IMPORT TOASTIFY ---
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

// --- Import Context ---
import { ComparisonProvider } from './context/ComparisonContext';

// --- Import các Component chung ---
import Navigation from './components/Header/Navigation/navigation';
import Footer from './components/Footer/footer';

// --- Import các Component Trang Chủ ---
import Banner from './components/Banner/banner';
import Industries from './components/Industries/industries';
import CaseStudyVideos from './components/CaseStudyVideos/case_study_videos';
import Updates from './components/Updates/updates';
import Discover from './components/Discover/discover';
import SocialMedia from './components/SocialMedia/social_media';
import PreFooter from './components/PreFooter/pre_footer';
import NotFound from './pages/NotFound/notFound';

// --- Import Pages Khách Hàng ---
import PolicyPage from "./pages/Policy/policy";
import IndustryMainPage from './pages/industries_main_page/industries_main_page';
import ApplicationDetail from './pages/Details/applicationDetail';
import Contact from "./pages/Contact/contact";
import Product from "./pages/Product/product";
import DataSecurity from "./pages/Support/DataSecurity/dataSecurity";
import ServiceRequest from "./pages/Support/ServiceRequest/serviceRequest";
import Care from "./pages/Support/Care/care";
import News from "./pages/Insights/News/news";
import NewsDetail from "./pages/Insights/News/newsDetail";
import Events from "./pages/Events/events";
import EventDetail from "./pages/Events/eventDetail";
import Comparison from "./pages/Comparison/comparison";
import Ecosystem from "./pages/Ecosystem/ecosystem";

// --- [MỚI] IMPORT PAGES ADMIN ---
// Bạn nhớ kiểm tra đúng đường dẫn thư mục nhé
// import ListProducts from './pages/Admin/ListProducts'; // Tạm ẩn vì chưa có file này trong Client (bạn cần copy từ Admin sang)
import ProductBuilder from './pages/ProductBuilder/ProductBuilder';

// Component Trang Chủ
const HomePage = () => {
  return (
    <>
      <Banner />
      <main>
        <Industries />
        <CaseStudyVideos />
        <Updates />
        <Discover />
        <SocialMedia />
        <PreFooter />
      </main>
    </>
  );
};

// --- [MỚI] Component Layout Wrapper ---
// Mục đích: Để kiểm tra xem đang ở trang Admin hay trang Khách để ẩn/hiện Header, Footer
const Layout = ({ children }) => {
  const location = useLocation();
  
  // Kiểm tra nếu đường dẫn bắt đầu bằng "/admin"
  const isAdminRoute = location.pathname.startsWith('/admin');

  return (
    <div className="min-h-screen bg-white flex flex-col">
      {/* Chỉ hiện Navigation nếu KHÔNG phải trang Admin */}
      {!isAdminRoute && <Navigation />}

      {children}

      {/* Chỉ hiện Footer nếu KHÔNG phải trang Admin */}
      {!isAdminRoute && <Footer />}
    </div>
  );
};

function App() {
  return (
    <ComparisonProvider>
      <Router future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
        
        <ScrollToTop />
        
        <ToastContainer 
          position="top-right" 
          autoClose={3000} 
          hideProgressBar={false}
          newestOnTop={false}
          closeOnClick
          rtl={false}
          pauseOnFocusLoss
          draggable
          pauseOnHover
          theme="light"
        />

        {/* Bọc toàn bộ nội dung trong Layout để xử lý logic ẩn hiện Header/Footer */}
        <Layout>
          <Routes>
            {/* --- TRANG KHÁCH HÀNG (CLIENT) --- */}
            <Route path="/" element={<HomePage />} />
            <Route path="/industries/:slug" element={<IndustryMainPage />} />
            <Route path="/industries/:slug/:subSlug" element={<ApplicationDetail />} />
            <Route path="/policy" element={<PolicyPage />} />
            <Route path="/contact" element={<Contact />} />
            <Route path="/product" element={<Product />} />
            <Route path="/comparison" element={<Comparison />} />
            <Route path="/support/data-security" element={<DataSecurity />} />
            <Route path="/support/service-request" element={<ServiceRequest />} />
            <Route path="/support/care" element={<Care />} />
            <Route path="/insights/news" element={<News />} />
            <Route path="/insights/news/newsDetail" element={<NewsDetail />} />
            <Route path="/ecosystem" element={<Ecosystem />} />
            <Route path="/insights/news/:id" element={<NewsDetail />} />

          {/* Events Routes */}
          <Route path="/events" element={<Events />} />
          <Route path="/events/:id" element={<EventDetail />} />

            {/* --- [MỚI] ADMIN ROUTES --- */}
            {/* 1. Trang danh sách quản lý sản phẩm */}
            {/* <Route path="/admin/products" element={<ListProducts />} /> */}
            
            {/* 2. Trang Page Builder (Kéo thả giao diện) */}
            <Route path="/admin/builder/:productId" element={<ProductBuilder />} />

            {/* Trang 404 */}
            <Route path="*" element={<NotFound />} />
          </Routes>
        </Layout>

      </Router>
    </ComparisonProvider>
  );
}

export default App;