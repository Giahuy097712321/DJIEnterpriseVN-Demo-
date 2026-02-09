import {
  AppBar,
  Toolbar,
  IconButton,
  Avatar,
  Menu,
  MenuItem,
  Typography,
  Badge,
} from "@mui/material";
import LogoutIcon from "@mui/icons-material/Logout";
import NotificationsIcon from "@mui/icons-material/Notifications";
import { RiAdminFill } from "react-icons/ri";
import Logo from "../../assets/logo.png"
import { useState } from "react";
import "./header.css";

const Header = () => {
  const [anchorUser, setAnchorUser] = useState(null);
  const [anchorNotify, setAnchorNotify] = useState(null);

  return (
    <AppBar position="fixed" className="admin-header" elevation={0}>
      <Toolbar className="admin-header__toolbar">

        {/* LEFT */}
        <div className="admin-header__left">
          {/* LOGO */}
          <img src={Logo} alt="logo" className="admin-header__logo" />


        </div>


        {/* RIGHT */}
        <div className="admin-header__right">
          {/* NOTIFICATION */}
          <IconButton disableRipple onClick={(e) => setAnchorUser(e.currentTarget)}>
            <Avatar className="admin-header__avatar">
              <RiAdminFill size={18} />
            </Avatar>
          </IconButton>

          <IconButton
            disableRipple
            onClick={(e) => setAnchorNotify(e.currentTarget)}
          >
            <Badge badgeContent={1} color="primary">
              <NotificationsIcon />
            </Badge>
          </IconButton>

        </div>

        {/* NOTIFICATION DROPDOWN */}
        <Menu
          anchorEl={anchorNotify}
          open={Boolean(anchorNotify)}
          onClose={() => setAnchorNotify(null)}
          anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
          transformOrigin={{ vertical: "top", horizontal: "right" }}
        >
          <MenuItem>Hệ thống vừa cập nhật</MenuItem>
          <MenuItem>Có sản phẩm sắp hết hàng</MenuItem>
          <MenuItem>Người dùng mới đăng ký</MenuItem>
        </Menu>

        {/* USER DROPDOWN */}
        <Menu
          anchorEl={anchorUser}
          open={Boolean(anchorUser)}
          onClose={() => setAnchorUser(null)}
          anchorOrigin={{ vertical: "bottom", horizontal: "left" }}
          transformOrigin={{ vertical: "top", horizontal: "left" }}
        >
          <MenuItem>
            <LogoutIcon fontSize="small" style={{ marginRight: 8 }} />
            Đăng xuất
          </MenuItem>
        </Menu>

      </Toolbar>
    </AppBar>
  );
};

export default Header;
