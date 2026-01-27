import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import ScrollToTop from "./components/ScrollToTop/ScrollToTop";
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
import PreFooter from './components/PreFooter/pre_footer';
import NotFound from './pages/NotFound/notFound';


// --- Import Trang Con (Pages) ---
// Lưu ý: Đảm bảo đường dẫn này đúng với cấu trúc thư mục thực tế của bạn
import PublicSafety from './pages/PublicSafety/publicSafety';

// [MỚI] Import trang Chi tiết Ứng dụng
import ApplicationDetail from './pages/Details/applicationDetail';

import Contact from "./pages/Contact/contact";
import Product from "./pages/Product/product";

import DataSecurity from "./pages/Support/DataSecurity/dataSecurity";
import ServiceRequest from "./pages/Support/ServiceRequest/serviceRequest";
import Care from "./pages/Support/Care/care";

import News from "./pages/Insights/News/news";

// Component Trang Chủ (Gom nhóm các phần nội dung của trang chủ lại)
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
    // Bọc toàn bộ ứng dụng trong Router
    <Router>
      <ScrollToTop />
      <div className="min-h-screen bg-white flex flex-col">

        {/* Navigation luôn hiển thị ở trên cùng mọi trang */}
        <Navigation />

        {/* Khu vực thay đổi nội dung dựa theo đường dẫn (URL) */}
        <Routes>

          {/* 1. Đường dẫn gốc "/" -> Hiển thị Trang Chủ */}
          <Route path="/" element={<HomePage />} />

          {/* 2. Đường dẫn "/industries/public-safety" -> Hiển thị trang Public Safety */}
          <Route path="/industries/public-safety" element={<PublicSafety />} />

          {/* [MỚI] 3. Đường dẫn chi tiết ứng dụng (khi bấm vào card trong Public Safety) */}
          <Route
            path="/industries/public-safety/situational-awareness"
            element={<ApplicationDetail />}
          />
          <Route path="/contact" element={<Contact />} />
          <Route path="/product" element={<Product />} />

          <Route path="/support/data-security" element={<DataSecurity />} />
          <Route path="/support/service-request" element={<ServiceRequest />} />
          <Route path="/support/care" element={<Care />} />

          <Route path="/insights/news" element={<News />} />

           <Route path="*" element={<NotFound />} />
        </Routes>

        {/* Footer luôn hiển thị ở dưới cùng mọi trang */}
        <Footer />

      </div>
    </Router>
  );
}

export default App;