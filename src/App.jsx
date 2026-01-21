import React from 'react';
// Import component Navigation theo đúng đường dẫn thư mục bạn đã gửi
import Navigation from './components/Header/Navigation/navigation';

// Nếu bạn đã tạo Banner (Slider), hãy import nó ở đây. 
// Dựa vào hình ảnh thư mục bạn gửi, tôi đoán đường dẫn là:
// import Banner from './components/Banner/banner'; 

function App() {
  return (
    <div className="min-h-screen bg-white">
      {/* 1. Thanh điều hướng */}
      <Navigation />

      {/* 2. Phần nội dung chính (Main Content) */}
      <main>
        {/* Nếu bạn đã có Banner thì bỏ comment dòng dưới để hiển thị */}
        {/* <Banner /> */}

        {/* --- Nội dung demo tạm thời để bạn thấy giao diện --- */}
        <div className="max-w-[1440px] mx-auto px-4 py-10 text-center">
          <h1 className="text-4xl font-bold text-gray-900 mb-4">
            Welcome to DJI Enterprise
          </h1>
          <p className="text-gray-600 mb-8">
            Nội dung website sẽ được hiển thị ở đây.
          </p>
          
          {/* Khoảng trống giả để test hiệu ứng cuộn trang (Sticky Navbar) */}
          <div className="h-[1000px] bg-gray-50 rounded-lg border-2 border-dashed border-gray-300 flex items-center justify-center text-gray-400">
            Scroll xuống để kiểm tra Menu dính ở trên cùng
          </div>
        </div>
      </main>
    </div>
  )
}

export default App