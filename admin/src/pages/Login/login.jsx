import { useState } from "react";
import { FiEye, FiEyeOff } from "react-icons/fi";
import "./login.css";

const Login = () => {
    const [showPassword, setShowPassword] = useState(false);

    const handleSubmit = (e) => {
        e.preventDefault();
        localStorage.setItem("token", "admin-token");
        window.location.href = "/";
    };

    return (
        <div className="login-page">
            <div className="login-box">
                <h1 className="login-title">DJI ENTERPRISE VIỆT NAM</h1>
                <p className="login-subtitle">Admin Dashboard</p>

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

                    {/* DIVIDER + CONTACT */}
                    <div className="login-divider">
                        <span></span>
                    </div>

                    <p className="login-help">
                        Gặp sự cố về tài khoản? <b>Vui lòng liên hệ: XXX</b>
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
