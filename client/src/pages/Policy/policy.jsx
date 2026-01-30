import { useEffect, useRef, useState } from "react";
import "./policy.css";

export default function Policy() {
    const sections = [
        {
            id: "disclosure",
            title: "Khi chúng tôi tiết lộ thông tin",
            content: `
Chúng tôi có thể chia sẻ thông tin của bạn trong các trường hợp sau:

• Khi có sự đồng ý của bạn.
• Với đối tác kinh doanh nhằm cung cấp sản phẩm và dịch vụ.
• Khi được yêu cầu bởi cơ quan nhà nước có thẩm quyền.
• Để tuân thủ nghĩa vụ pháp lý hoặc bảo vệ quyền lợi hợp pháp.
`
        },
        {
            id: "usage",
            title: "Cách chúng tôi sử dụng thông tin",
            content: `
Thông tin thu thập được sử dụng để:

• Vận hành và duy trì dịch vụ.
• Xác minh và quản lý tài khoản người dùng.
• Cá nhân hóa nội dung và trải nghiệm.
• Phân tích dữ liệu để cải tiến sản phẩm.
`
        },
        {
            id: "collection",
            title: "Thông tin chúng tôi thu thập",
            content: `
• Thông tin cá nhân: tên, email, số điện thoại.
• Thông tin giao dịch và thanh toán.
• Dữ liệu sử dụng, nhật ký hệ thống.
• Thông tin thiết bị và trình duyệt.
`
        },
        {
            id: "encryption",
            title: "Mã hóa dữ liệu",
            content: `
Dữ liệu được mã hóa trong quá trình truyền tải và lưu trữ bằng các tiêu chuẩn bảo mật hiện đại như AES-256 và TLS.
`
        },
        {
            id: "cloud",
            title: "Bảo mật lưu trữ dữ liệu đám mây",
            content: `
Dữ liệu được lưu trữ trên hạ tầng đám mây với các lớp bảo vệ vật lý và logic, kiểm soát truy cập nghiêm ngặt.
`
        },
        {
            id: "deletion",
            title: "Xóa dữ liệu",
            content: `
Người dùng có thể yêu cầu xóa dữ liệu cá nhân hoặc khôi phục thiết bị về trạng thái ban đầu thông qua hệ thống hỗ trợ.
`
        },
        {
            id: "audit",
            title: "Kiểm toán bảo mật bên thứ ba",
            content: `
Hệ thống của chúng tôi được kiểm toán định kỳ bởi các tổ chức bảo mật độc lập nhằm đảm bảo tuân thủ tiêu chuẩn quốc tế.
`
        }
    ];

    const [activeId, setActiveId] = useState(sections[0].id);
    const sectionRefs = useRef({});

    useEffect(() => {
        const observer = new IntersectionObserver(
            (entries) => {
                entries.forEach((entry) => {
                    if (entry.isIntersecting) {
                        setActiveId(entry.target.id);
                    }
                });
            },
            {
                rootMargin: "-40% 0px -40% 0px"
            }
        );

        sections.forEach((s) => {
            if (sectionRefs.current[s.id]) {
                observer.observe(sectionRefs.current[s.id]);
            }
        });

        return () => observer.disconnect();
    }, []);

    const scrollTo = (id) => {
        sectionRefs.current[id]?.scrollIntoView({
            behavior: "smooth",
            block: "start"
        });
    };

    return (
        <div className="policy-page">
            {/* LEFT MENU */}
            <aside className="policy-sidebar">
                <h3>Chính sách</h3>
                <ul>
                    {sections.map((s) => (
                        <li
                            key={s.id}
                            className={activeId === s.id ? "active" : ""}
                            onClick={() => scrollTo(s.id)}
                        >
                            {s.title}
                        </li>
                    ))}
                </ul>
            </aside>

            {/* CONTENT */}
            <main className="policy-content">
                <h1>Chính sách bảo mật (TEST)</h1>

                {sections.map((s) => (
                    <section
                        key={s.id}
                        id={s.id}
                        ref={(el) => (sectionRefs.current[s.id] = el)}
                        className="policy-section"
                    >
                        <h2>{s.title}</h2>
                        <p>{s.content}</p>
                    </section>
                ))}
            </main>
        </div>
    );
}
