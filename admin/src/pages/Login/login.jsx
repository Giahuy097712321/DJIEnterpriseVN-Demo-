import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { FiEye, FiEyeOff } from "react-icons/fi";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import "./login.css";

const Login = () => {
  const [showPassword, setShowPassword] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [errors, setErrors] = useState({});

  const navigate = useNavigate();

  const validate = () => {
    const newErrors = {};

    if (!email.trim()) newErrors.email = "Vui lòng nhập email";
    if (!password.trim()) newErrors.password = "Vui lòng nhập mật khẩu";

    setErrors(newErrors);

    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    if (!validate()) return;

    // fake login thành công
    localStorage.setItem("token", "admin-token");

    toast.success("Đăng nhập thành công!", {
      position: "top-right",
      autoClose: 1500,
    });

    setTimeout(() => {
      navigate("/banner");
    }, 1500);
  };

  return (
    <div className="login-page">
      <ToastContainer />

      <div className="login-left-text">
        <h2>EMAIL VÀ PASS BẤT KỲ</h2>
        <h2>Để Đăng Nhập</h2>
      </div>

      <div className="login-box">
        <h1 className="login-title">DJI ENTERPRISE VIỆT NAM</h1>
        <p className="login-subtitle">ĐĂNG NHẬP</p>
        <p className="login-subtitle">ADMIN-DASHBOARD</p>

        <form onSubmit={handleSubmit}>
          {/* EMAIL */}
          {errors.email && (
            <p className="field-error">{errors.email}</p>
          )}

          <input
            type="email"
            placeholder="Email"
            value={email}
            onChange={(e) => {
              setEmail(e.target.value);
              setErrors({ ...errors, email: "" });
            }}
            className={`login-input ${errors.email ? "input-error" : ""}`}
          />

          {/* PASSWORD */}
          {errors.password && (
            <p className="field-error">{errors.password}</p>
          )}

          <div className="password-wrapper">
            <input
              type={showPassword ? "text" : "password"}
              placeholder="Mật khẩu"
              value={password}
              onChange={(e) => {
                setPassword(e.target.value);
                setErrors({ ...errors, password: "" });
              }}
              className={`login-input ${errors.password ? "input-error" : ""}`}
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
