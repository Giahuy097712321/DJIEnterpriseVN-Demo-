export const navigationText = {
  en: {
    common: {
      contact: "Contact Us",
      language: "Language",
      learningCenter: "Learning Center",
      events: "Events"
    },

    menu: {
      Industries: {
        label: "Industries",
        tabs: [
          {
            name: "Public Safety",
            footer: "Learn more about Public Safety solutions >",
            content: [
              {
                title: "Law Enforcement",
                items: [
                  { label: "Situational Awareness", path: "/industries/public-safety/situational-awareness" },
                  { label: "First Response" },
                  { label: "Collision Reconstruction" }
                ]
              },
              { title: "Firefighting", items: ["Urban Fires", "Wildfires", "Additional Response"] },
              { title: "Emergency Response", items: ["Disaster Response"] },
              { title: "Search and Rescue", items: ["Search and Rescue"] },
              { title: "Private Security", items: ["Private Security"] }
            ]
          },
          {
            name: "Geospatial",
            footer: "Learn more about Geospatial solutions >",
            content: [
              { title: "Surveying & Mapping", items: ["Land Surveying", "Urban Planning"] },
              { title: "AEC", items: ["Construction Monitoring"] }
            ]
          },
          {
            name: "Inspection",
            footer: "Learn more about Inspection solutions >",
            content: [
              { title: "Energy", items: ["Powerline Inspection"] },
              { title: "Oil & Gas", items: ["Pipeline Inspection"] }
            ]
          }
        ]
      },

      Products: {
        label: "Products",
        drones: "Drones",
        payloads: "Payloads",
        software: "Software",
        accessories: "Accessories",
        developer: "Developer Technologies"
      },

      Ecosystem: {
        label: "Ecosystem",
        columns: [
          {
            title: "Ecosystem Solution Catalogue",
            desc: "Learn DJI Ecosystem Solution to Expand Drone Application"
          },
          {
            title: "DJI Developer",
            desc: "Automate DJI Drones with Powerful Customization Tools"
          }
        ]
      },

      Support: {
        label: "Support",
        columns: [
          { title: "Data Security", desc: "Put Your Data First" },
          { title: "Service Request and Inquiry", desc: "Start your service journey" },
          { title: "DJI Care Enterprise", desc: "Comprehensive Fleet Protection" },
          { title: "UTC Training", desc: "UAS Training Center" },
          { title: "Fly Safe", desc: "Tips, Regulations, and Geo Unlocking" },
          { title: "DJI Maintenance Program", desc: "Keep Your Fleet Online" }
        ]
      },

      Insights: {
        label: "Insights",
        columns: [
          { title: "Blogs", desc: "The latest on enterprise drones" },
          { title: "Users Stories", desc: "How industry leaders are putting drones to work" },
          { title: "News", desc: "Stay informed with the latest Enterprise drone trends" },
          { title: "Rescue Map", desc: "Drone have helped rescue people around the world" }
        ]
      }
    }
  },

  vi: {
    common: {
      contact: "Liên hệ",
      language: "Ngôn ngữ",
      learningCenter: "Trung tâm đào tạo",
      events: "Sự kiện"
    },

    menu: {
      Industries: {
        label: "Ngành nghề",
        tabs: [
          {
            name: "An ninh công cộng",
            footer: "Tìm hiểu giải pháp An ninh công cộng >",
            content: [
              {
                title: "Thực thi pháp luật",
                items: [
                  { label: "Nhận thức tình huống", path: "/industries/public-safety/situational-awareness" },
                  { label: "Ứng cứu khẩn cấp" },
                  { label: "Tái dựng tai nạn" }
                ]
              },
              { title: "Chữa cháy", items: ["Cháy đô thị", "Cháy rừng", "Ứng phó bổ sung"] },
              { title: "Ứng phó thiên tai", items: ["Ứng phó thảm họa"] },
              { title: "Tìm kiếm & cứu nạn", items: ["Tìm kiếm & cứu nạn"] },
              { title: "An ninh tư nhân", items: ["An ninh tư nhân"] }
            ]
          }
        ]
      },

      Products: { label: "Sản phẩm" },
      Ecosystem: { label: "Hệ sinh thái" },
      Support: { label: "Hỗ trợ" },
      Insights: { label: "Thông tin" }
    }
  }
};
