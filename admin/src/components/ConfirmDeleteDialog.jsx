import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  Typography,
  Box
} from "@mui/material";
import WarningAmberIcon from "@mui/icons-material/WarningAmber";

const ConfirmDeleteDialog = ({ open, onClose, onConfirm }) => {
  return (
    <Dialog
      open={open}
      onClose={onClose}
      PaperProps={{
        sx: {
          borderRadius: 3,
          minWidth: 360,
        },
      }}
    >
      {/* ===== HEADER (ĐỎ) ===== */}
      <DialogTitle
        sx={{
          bgcolor: "#d32f2f",
          color: "white",
          display: "flex",
          alignItems: "center",
          gap: 1.5,
          fontWeight: 600,
        }}
      >
        <WarningAmberIcon />
        Xác Nhận Xóa
      </DialogTitle>

      {/* ===== CONTENT ===== */}
      <DialogContent sx={{ mt: 2 }}>
        <Typography fontWeight={500}>
          Bạn chắc chắn muốn <b style={{ color: "#d32f2f" }} >xoá mục này</b> ?
        </Typography>

        <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
          Hành động này <b> không thể hoàn tác </b>.
        </Typography>
      </DialogContent>

      {/* ===== ACTIONS ===== */}
      <DialogActions sx={{ p: 2 }}>
        <Button onClick={onClose} variant="outlined">
          Hủy
        </Button>

        <Button
          color="error"
          variant="contained"
          onClick={onConfirm}
          sx={{
            fontWeight: 600,
            boxShadow: "0 4px 12px rgba(211,47,47,0.4)",
          }}
        >
          Xóa ngay
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default ConfirmDeleteDialog;
