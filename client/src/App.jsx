import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import ScrollToTop from "./components/ScrollToTop/ScrollToTop";

// --- 1. IMPORT TOASTIFY VÀ CSS (BẮT BUỘC ĐỂ HIỆN THÔNG BÁO) ---
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

// --- Import Context ---
import { ComparisonProvider } from './context/ComparisonContext';

// --- Import các Component chung (Header, Footer) ---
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

// --- Import Trang Con (Pages) ---
import PolicyPage from "./pages/Policy/policy";
import IndustryMainPage from './pages/industries_main_page/industries_main_page';
import ApplicationDetail from './pages/Details/applicationDetail'; // Trang chi tiết bạn vừa làm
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

import Ecosystem from "./pages/Ecosystem/ecosystem"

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
      {/* Thêm prop future để tắt cảnh báo React Router v7 */}
      <Router future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
      
      <ScrollToTop />
      
      {/* --- 2. CẤU HÌNH TOAST CONTAINER (ĐỂ HIỂN THỊ THÔNG BÁO POPUP) --- */}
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

        {/* Navigation luôn hiển thị ở trên cùng mọi trang */}
        <Navigation />

        {/* Khu vực thay đổi nội dung dựa theo đường dẫn (URL) */}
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

          {/* Các trang tĩnh khác */}
          <Route path="/policy" element={<PolicyPage />} />
          <Route path="/contact" element={<Contact />} />
          <Route path="/product" element={<Product />} />
          <Route path="/comparison" element={<Comparison />} />

          {/* Support Routes */}
          <Route path="/support/data-security" element={<DataSecurity />} />
          <Route path="/support/service-request" element={<ServiceRequest />} />
          <Route path="/support/care" element={<Care />} />

          {/* Insights Routes */}
          <Route path="/insights/news" element={<News />} />
          <Route path="/insights/news/newsDetail" element={<NewsDetail />} />

          <Route path="/ecosystem" element={<Ecosystem />} />

          <Route path="/insights/news/:id" element={<NewsDetail />} />

          {/* Events Routes */}
          <Route path="/events" element={<Events />} />
          <Route path="/events/:id" element={<EventDetail />} />
          
          {/* Trang 404 */}
          <Route path="*" element={<NotFound />} />
        </Routes>

        <TopFooter />
        {/* Footer luôn hiển thị ở dưới cùng mọi trang */}
        <Footer />

      </div>
      </Router>
    </ComparisonProvider>
  );
}

export default App;