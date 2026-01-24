import React, { useEffect } from 'react';
import { Link } from 'react-router-dom';
import './PublicSafety.css'; // Import file CSS

const PublicSafety = () => {
  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  // --- DỮ LIỆU TĨNH ---
  const heroData = {
    title: "An Ninh Công Cộng",
    subtitle: "Máy bay không người lái nâng cao năng lực của các cơ quan an toàn công cộng bằng cách cải thiện thời gian phản ứng, giảm chi phí vận hành và nâng cao khả năng ra quyết định trong khi đảm bảo an toàn cho nhân viên trong các hoạt động quan trọng.",
    bgImage: "https://images.unsplash.com/photo-1558253193-4a154c1e7a4b?q=80&w=2070&auto=format&fit=crop"
  };

  const sections = [
    {
      id: "law-enforcement",
      title: "Thi Hành Pháp Luật",
      description: "Máy bay không người lái mang lại cho các phòng cảnh sát khả năng nhìn nhận tình huống tốt hơn, hoạt động an toàn hơn cho các sĩ quan và người dân, tiết kiệm chi phí và ra quyết định chính xác hơn, phục vụ cộng đồng hiệu quả hơn.",
      layout: "grid-3",
      items: [
        {
          title: "Nhận Thức Tình Huống",
          desc: "Thu thập thông tin tình báo trên không về các tình huống đang phát triển với hình ảnh chất lượng cao, thời gian thực, hỗ trợ các đội trên mặt đất và nâng cao khả năng ra quyết định.",
          image: "https://images.unsplash.com/photo-1527011046414-4781f1f94f8c?q=80&w=2069&auto=format&fit=crop"
        },
        {
          title: "Phản Hồi Đầu Tiên",
          desc: "Giảm thời gian phản hồi và phân bố tài nguyên hiệu quả hơn với các hoạt động drone phản ứng đầu tiên (DFR) kịp thời.",
          image: "https://images.unsplash.com/photo-1527011046414-4781f1f94f8c?q=80&w=2069&auto=format&fit=crop"
        },
        {
          title: "Tái Dựng Tai Nạn Và Giám Định Pháp Y. ",
          desc: "Dọn đường nhanh hơn với việc thu thập và tái tạo dữ liệu bằng drone một cách hiệu quả và chính xác. Đảm bảo an toàn cho nhân viên và số hóa quy trình pháp y.",
          image: "https://images.unsplash.com/photo-1527011046414-4781f1f94f8c?q=80&w=2069&auto=format&fit=crop"
        }
      ]
    },
    {
      id: "firefighting",
      title: "Phòng Cháy Và Chữa Cháy",
      description: "Drones offer firefighters enhanced safety and versatility, providing thermal imaging to pinpoint hotspots in urban fires, wildfires, and more, ensuring efficient, informed responses.",
      layout: "grid-3",
      items: [
        {
          title: "Cháy Trong Đô Thị",
          desc: "Ứng phó với các sự cố cháy đô thị bằng các kết quả đo nhiệt từ drone; nâng cao hiệu quả phản ứng bằng cách xác định điểm nóng và triển khai đội ngũ một cách hiệu quả hơn.",
          image: "https://images.unsplash.com/photo-1527011046414-4781f1f94f8c?q=80&w=2069&auto=format&fit=crop"
        },
        {
          title: "Cháy Rừng",
          desc: "Cải thiện phản ứng với cháy rừng bằng cách cung cấp thông tin quan trọng từ trên không. Xác định các điểm nóng chính xác hơn và nâng cao an toàn cho nhân viên ứng phó trong khi hỗ trợ việc triển khai nguồn lực một cách chiến lược.",
          image: "https://images.unsplash.com/photo-1527011046414-4781f1f94f8c?q=80&w=2069&auto=format&fit=crop"
        },
        {
          title: "Phản Hồi Bổ Sung",
          desc: "Đa dạng hóa phạm vi phản ứng của bạn cho các tình huống nguy hiểm về hóa chất, cứu hộ trên nước và các tình huống khẩn cấp khác với hỗ trợ trên không đa năng.",
          image: "https://images.unsplash.com/photo-1527011046414-4781f1f94f8c?q=80&w=2069&auto=format&fit=crop"
        }
      ]
    },
    {
      id: "emergency-response",
      title: "Ứng Phó Khẩn Cấp",
      description: "Sử dụng drone để thu thập thông tin hình ảnh và nhiệt quan trọng, cải thiện cả các biện pháp phòng ngừa lẫn các phản ứng chiến thuật trước các thảm họa thiên nhiên như lũ lụt, sạt lở đất và động đất.",
      layout: "single",
      items: [
        {
          title: "Phòng Ngừa Và Ứng Phó Thiên Tai",
          desc: "Tận dụng sức mạnh của drone để thu thập dữ liệu hình ảnh và nhiệt quan trọng, nâng cao các chiến lược phòng ngừa và phương án ứng phó trong các thảm họa thiên nhiên, bao gồm lũ lụt, sạt lở đất, động đất và nhiều hơn nữa.",
          image: "https://images.unsplash.com/photo-1469571486292-0ba58a3f068b?q=80&w=2070&auto=format&fit=crop"
        }
      ]
    },
    {
      id: "search-rescue",
      title: "Tìm Kiếm Và Cứu Hộ",
      description: "Những người phản ứng đầu tiên đang sử dụng các giải pháp trên không của DJI để hỗ trợ trong các nhiệm vụ tìm kiếm và cứu nạn. Máy bay không người lái có thể quét nhanh các khu vực rộng lớn và giúp xác định vị trí những người gặp nạn nhờ các cảm biến hình ảnh và nhiệt độ độ phân giải cao.",
      layout: "single",
      items: [
        {
          title: "Tìm Kiếm Và Cứu Hộ",
          desc: "Tối ưu hóa các nhiệm vụ tìm kiếm và cứu nạn bằng cách nhanh chóng quét các khu vực rộng lớn và khó di chuyển, sử dụng hình ảnh nhiệt trên không để xác định vị trí của những người mất tích.",
          image: "https://images.unsplash.com/photo-1469571486292-0ba58a3f068b?q=80&w=2070&auto=format&fit=crop"
        }
      ]
    },
    {
      id: "private-security",
      title: "An Ninh Cá Nhân",
      description: "Sử dụng máy bay không người lái để quét an ninh nhanh trên diện rộng, phát hiện các rủi ro về an ninh và hỗ trợ các đội mặt đất với thông tin tình huống vượt trội.",
      layout: "single",
      items: [
        {
          title: "An Ninh Cá Nhân",
          desc: "Tuần tra nhanh các khu vực rộng lớn để xác định các mối đe dọa an ninh tiềm ẩn và hỗ trợ các đội mặt đất với nhận thức tình huống nâng cao.",
          image: "https://images.unsplash.com/photo-1469571486292-0ba58a3f068b?q=80&w=2070&auto=format&fit=crop"
        }
      ]
    },
    {
      id: "wildlife-protection",
      title: "Bảo Vệ Động Vật Hoang Dã",
      description: "Việc giám sát và bảo tồn động vật hoang dã là những nhiệm vụ quan trọng nhưng đầy thách thức. Việc tích hợp công nghệ drone có thể hỗ trợ trong việc giám sát và bảo vệ động vật hoang dã.",
      layout: "single",
      items: [
        {
          title: "Bảo Vệ Động Vật Hoang Dã",
          desc: "Máy bay không người lái nâng cao hiệu quả giám sát bằng cách nhanh chóng bao quát các khu vực rộng lớn và xác định các đối tượng quan tâm bằng camera zoom độ phân giải cao và camera ảnh nhiệt.",
          image: "https://images.unsplash.com/photo-1469571486292-0ba58a3f068b?q=80&w=2070&auto=format&fit=crop"
        }
      ]
    }
  ];

  return (
    <div className="ps-container-fluid">

      {/* --- HERO SECTION --- */}
      <div className="ps-hero">
        <div className="ps-hero-bg">
          <img
            src={heroData.bgImage}
            alt={heroData.title}
            className="ps-hero-img"
          />
          <div className="ps-hero-overlay"></div>
        </div>

        <div className="ps-hero-content">
          <h1 className="ps-hero-title">{heroData.title}</h1>
          <p className="ps-hero-subtitle">
            {heroData.subtitle}
          </p>
        </div>
      </div>

      {/* --- CONTENT SECTIONS --- */}
      <div className="ps-content-bg">
        <div className="ps-main-container">

          {sections.map((section) => (
            <div key={section.id} id={section.id} className="ps-section">

              {/* Header của Section */}
              <div className="ps-section-header">
                <h2 className="ps-section-title">
                  {section.title}
                </h2>
                <p className="ps-section-desc">
                  {section.description}
                </p>
              </div>

              <div className="ps-section-body">
                <h3 className="ps-app-heading">Ứng dụng cho</h3>

                {/* Grid Layout: Chọn class dựa trên layout config */}
                <div className={`ps-grid ${section.layout === 'grid-3' ? 'ps-grid-3' : 'ps-grid-2'}`}>

                  {section.items.map((item, idx) => (
                    <Link
                      to="/industries/public-safety/situational-awareness"
                      key={idx}
                      className="ps-card group" // group class để support hover effect cho ảnh con nếu cần
                    >

                      {/* Ảnh Card */}
                      <div className="ps-card-img-wrapper">
                        <img
                          src={item.image}
                          alt={item.title}
                          className="ps-card-img"
                        />
                      </div>

                      {/* Nội dung Card */}
                      <div className="ps-card-body">
                        <h4 className="ps-card-title">
                          {item.title}
                        </h4>
                        <p className="ps-card-desc">
                          {item.desc}
                        </p>
                      </div>

                    </Link>
                  ))}

                </div>
              </div>

            </div>
          ))}

        </div>
      </div>

    </div>
  );
};

export default PublicSafety;