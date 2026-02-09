import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { FiEye, FiEyeOff } from "react-icons/fi";
import { Link } from "react-router-dom";
import "./login.css";

const Login = () => {
    const [showPassword, setShowPassword] = useState(false);
    const navigate = useNavigate();

    const handleSubmit = (e) => {
        e.preventDefault();

        navigate("/banner");
    };

    return (
        <div className="login-page">
            <div className="login-left-text">
                <h2>EMAIL VÀ PASS BẤT KỲ</h2>
                <h2>Để Đăng Nhập</h2>
            </div>
            <div className="login-box">
                <h1 className="login-title">DJI ENTERPRISE VIỆT NAM</h1>
                <p className="login-subtitle">ADMIN-DASHBOARD</p>

                <form onSubmit={handleSubmit}>
                    <input
                        type="email"
                        placeholder="Email"
                        required
                        className="login-input"
                    />

                    <div className="password-wrapper">
                        <input
                            type={showPassword ? "text" : "password"}
                            placeholder="Mật khẩu"
                            required
                            className="login-input"
                        />

                        <span
                            className="password-toggle"
                            onClick={() => setShowPassword(!showPassword)}
                        >
                            {showPassword ? <FiEyeOff /> : <FiEye />}
                        </span>

                    </div>
                    <p className="login-help">
                        Gặp sự cố về tài khoản?{" "}
                        <a
                            href="https://oa.zalo.me/home"
                            target="_blank"
                            rel="noopener noreferrer"
                            className="login-help-link"
                        >
                            Liên hệ !
                        </a>

                    </p>

                    <button type="submit" className="login-btn">
                        Đăng nhập
                    </button>
                </form>
            </div>
        </div>
    );
};

export default Login;
