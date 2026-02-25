import React from 'react';
import { Routes, Route } from 'react-router-dom';
import ScrollToTop from "./components/ScrollToTop/ScrollToTop";

// --- 1. IMPORT TOASTIFY VÀ CSS ---
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

// --- Import Context ---
import { ComparisonProvider } from './context/ComparisonContext';

// --- Import các Component chung ---
import Navigation from './components/Header/Navigation/navigation';
import Footer from './components/Footer/footer';

// --- Import các Component của Trang Chủ ---
import Banner from './components/Banner/banner';
import Industries from './components/Industries/industries';
import CaseStudyVideos from './components/CaseStudyVideos/case_study_videos';
import Updates from './components/Updates/updates';
import Discover from './components/Discover/discover';
import SocialMedia from './components/SocialMedia/social_media';
import TopFooter from "./components/TopFooter/topFooter";
import PreFooter from './components/PreFooter/pre_footer';
import NotFound from './pages/NotFound/notFound';

// --- Import Pages ---
import PolicyPage from "./pages/Policy/policy";
import IndustryMainPage from './pages/industries_main_page/industries_main_page';
import ApplicationDetail from './pages/Details/applicationDetail'; // Trang chi tiết bạn vừa làm
import Contact from "./pages/Contact/contact";
import Product from "./pages/Product/product";

// --- [QUAN TRỌNG] IMPORT TRANG CHI TIẾT SẢN PHẨM ---
// (Hãy đảm bảo bạn đã tạo file này ở đúng đường dẫn src/pages/ProductDetail.jsx)
import ProductDetail from "./pages/Product/ProductDetail"; 
import ProductSpecs from "./pages/Product/ProductSpecs";

import DataSecurity from "./pages/Support/DataSecurity/dataSecurity";
import ServiceRequest from "./pages/Support/ServiceRequest/serviceRequest";
import Care from "./pages/Support/Care/care";
import News from "./pages/Insights/News/news";
import NewsDetail from "./pages/Insights/News/newsDetail";
import Blog from "./pages/Insights/Blog/Blog";
import BlogDetail from "./pages/Insights/Blog/BlogDetail";
import UserStories from "./pages/Insights/UserStores/UserStores";
import UserStoresDetail from "./pages/Insights/UserStores/UserStoresDetail";
import LearningCenter from "./pages/Insights/LearningCenter/LearningCenter";
import LearningCenterDetail from "./pages/Insights/LearningCenter/LearningCenterDetail";
import Events from "./pages/Events/events";
import EventDetail from "./pages/Events/eventDetail";
import Comparison from "./pages/Comparison/comparison";
import Ecosystem from "./pages/Ecosystem/ecosystem";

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

function App() {
  return (
    <ComparisonProvider>
      <ScrollToTop />
      
      {/* Cấu hình thông báo Popup */}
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

      <div className="min-h-screen bg-white flex flex-col">

        {/* Navigation luôn hiển thị ở trên cùng */}
        <Navigation />

        {/* Khu vực nội dung thay đổi theo URL */}
        <Routes>

          {/* Trang Chủ */}
          <Route path="/" element={<HomePage />} />

          {/* --- ROUTE CHO NGÀNH NGHỀ (Vd: /industries/public-safety) --- */}
          <Route path="/industries/:slug" element={<IndustryMainPage />} />

          {/* --- ROUTE CHO ỨNG DỤNG CHI TIẾT (Vd: /industries/public-safety/situational-awareness) --- */}
          {/* :slug là ngành cha, :subSlug là ứng dụng con */}
          <Route
            path="/industries/:slug/:subSlug"
            element={<ApplicationDetail />}
          />

          {/* Các trang tĩnh */}
          <Route path="/policy" element={<PolicyPage />} />
          <Route path="/contact" element={<Contact />} />

          {/* --- QUẢN LÝ SẢN PHẨM --- */}
          {/* 1. Trang danh sách sản phẩm */}
          <Route path="/product" element={<Product />} />
          
          {/* 2. [MỚI] Trang chi tiết sản phẩm (Zigzag Layout) */}
          {/* URL sẽ dạng /product/14, khớp với :id */}
          <Route path="/product/:id" element={<ProductDetail />} />

          {/* 3. Trang Specs */}
          <Route path="/product/:productId/specs" element={<ProductSpecs />} />

          <Route path="/comparison" element={<Comparison />} />

          {/* Support */}
          <Route path="/support/data-security" element={<DataSecurity />} />
          <Route path="/support/service-request" element={<ServiceRequest />} />
          <Route path="/support/care" element={<Care />} />

          {/* Insights / Tin tức */}
          <Route path="/insights/news" element={<News />} />
          <Route path="/insights/news/:id" element={<NewsDetail />} />
          <Route path="/blog" element={<Blog />} />
          <Route path="/blog/:id" element={<BlogDetail />} />
          <Route path="/user-stories" element={<UserStories />} />
          <Route path="/user-stores/:id" element={<UserStoresDetail />} />
          <Route path="/learning-center" element={<LearningCenter />} />
          <Route path="/learning-center/:id" element={<LearningCenterDetail />} />

          {/* Hệ sinh thái */}
          <Route path="/ecosystem" element={<Ecosystem />} />

          {/* Sự kiện */}
          <Route path="/events" element={<Events />} />
          <Route path="/events/:id" element={<EventDetail />} />
          
          {/* Trang 404 - Luôn để cuối cùng */}
          <Route path="*" element={<NotFound />} />
        </Routes>

        <TopFooter />
        {/* Footer luôn hiển thị ở dưới cùng */}
        <Footer />

      </div>
    </ComparisonProvider>
  );
}

export default App;