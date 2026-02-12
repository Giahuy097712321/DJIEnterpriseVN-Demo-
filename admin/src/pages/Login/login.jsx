import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { FiEye, FiEyeOff } from "react-icons/fi";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import "./login.css";

const Login = () => {
  const navigate = useNavigate();

  const [showPassword, setShowPassword] = useState(false);
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});

  // ================= VALIDATE =================
  const validate = () => {
    const newErrors = {};

    if (!username.trim()) newErrors.username = "Vui lòng nhập tên đăng nhập";
    if (!password.trim()) newErrors.password = "Vui lòng nhập mật khẩu";

    setErrors(newErrors);

    return Object.keys(newErrors).length === 0;
  };

  // ================= SUBMIT =================
  const handleSubmit = (e) => {
    e.preventDefault();

    if (!validate()) return;

    setLoading(true);
    // Gửi request đến API
    fetch('/api/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username, password })
    })
      .then(async (res) => {
        setLoading(false);
        const data = await res.json();
        if (!res.ok) throw new Error(data.message || 'Đăng nhập thất bại');

        // Lưu token và điều hướng
        if (data.token) {
          localStorage.setItem('token', data.token);
        }
        toast.success(data.message || 'Đăng nhập thành công!');
        setTimeout(() => navigate('/banner'), 800);
      })
      .catch((err) => {
        setLoading(false);
        toast.error(err.message || 'Đã xảy ra lỗi');
      });
  };

  // ================= UI =================
  return (
    <div className="login-page">
      <ToastContainer position="top-right" autoClose={1500} />

      {/* <div className="login-left-text">
        <h2>TÊN ĐĂNG NHẬP VÀ PASS BẤT KỲ</h2>
        <h2>Để Đăng Nhập</h2>
      </div> */}

      <div className="login-box">
        <h1 className="login-title">DJI ENTERPRISE VIỆT NAM</h1>
        <p className="login-subtitle">ĐĂNG NHẬP</p>
        <p className="login-subtitle">ADMIN-DASHBOARD</p>

        <form onSubmit={handleSubmit}>
          {/* ===== USERNAME ===== */}
          {errors.username && <p className="field-error">{errors.username}</p>}

          <input
            type="text"
            placeholder="Tên đăng nhập"
            disabled={loading}
            value={username}
            onChange={(e) => {
              setUsername(e.target.value);
              setErrors({ ...errors, username: "" });
            }}
            className={`login-input ${errors.username ? "input-error" : ""}`}
          />

          {/* ===== PASSWORD ===== */}
          {errors.password && <p className="field-error">{errors.password}</p>}

          <div className="password-wrapper">
            <input
              type={showPassword ? "text" : "password"}
              placeholder="Mật khẩu"
              disabled={loading}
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
            >
              Liên hệ !
            </a>
          </p>

          {/* ===== BUTTON ===== */}
          <button
            type="submit"
            className="login-btn"
            disabled={loading}
          >
            {loading ? (
              <>
                <span className="spinner" />
                <span style={{ marginLeft: 8 }}>Đang đăng nhập...</span>
              </>
            ) : (
              "Đăng nhập"
            )}
          </button>
        </form>
      </div>
    </div>
  );
};

export default Login;
