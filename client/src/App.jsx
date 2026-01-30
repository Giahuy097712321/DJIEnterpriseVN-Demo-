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
import PolicyPage from "./pages/Policy/policy";

// [QUAN TRỌNG]: Component này giờ sẽ xử lý hiển thị cho MỌI Lĩnh Vực
// Tôi đổi tên biến import thành IndustryMainPage cho đúng nghĩa (dù file vẫn tên cũ)
import IndustryMainPage from './pages/industries_main_page/industries_main_page';

import ApplicationDetail from './pages/Details/applicationDetail';
import Contact from "./pages/Contact/contact";
import Product from "./pages/Product/product";
import DataSecurity from "./pages/Support/DataSecurity/dataSecurity";
import ServiceRequest from "./pages/Support/ServiceRequest/serviceRequest";
import Care from "./pages/Support/Care/care";
import News from "./pages/Insights/News/news";
import NewsDetail from "./pages/Insights/News/newDetail"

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
    // Thêm prop future để tắt cảnh báo React Router v7
    <Router future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
      <ScrollToTop />
      <div className="min-h-screen bg-white flex flex-col">

        {/* Navigation luôn hiển thị ở trên cùng mọi trang */}
        <Navigation />

        {/* Khu vực thay đổi nội dung dựa theo đường dẫn (URL) */}
        <Routes>

          {/*Trang Chủ */}
          <Route path="/" element={<HomePage />} />

          {/* --- [SỬA ĐỔI QUAN TRỌNG 1] --- */}
          {/* Thay vì hardcode "/industries/public-safety", dùng ":slug" để bắt mọi ngành */}
          {/* Ví dụ: /industries/public-safety, /industries/geospatial đều vào đây */}
          <Route path="/industries/:slug" element={<IndustryMainPage />} />

          {/* --- [SỬA ĐỔI QUAN TRỌNG 2] --- */}
          {/* Route chi tiết ứng dụng con cũng cần động */}
          {/* Ví dụ: /industries/public-safety/situational-awareness */}
          <Route
            path="/industries/:slug/:subSlug"
            element={<ApplicationDetail />}
          />

          <Route path="/policy" element={<PolicyPage />} />

          <Route path="/contact" element={<Contact />} />
          <Route path="/product" element={<Product />} />

          <Route path="/support/data-security" element={<DataSecurity />} />
          <Route path="/support/service-request" element={<ServiceRequest />} />
          <Route path="/support/care" element={<Care />} />

          <Route path="/insights/news" element={<News />} />
          <Route path="/insights/news/newsDetail" element={<NewsDetail />} />
          <Route path="*" element={<NotFound />} />
        </Routes>

        {/* Footer luôn hiển thị ở dưới cùng mọi trang */}
        <Footer />

      </div>
    </Router>
  );
}

export default App;