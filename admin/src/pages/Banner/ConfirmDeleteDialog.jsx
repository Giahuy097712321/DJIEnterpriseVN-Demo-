import {
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    Button,
    Typography,
} from "@mui/material";

const ConfirmDeleteDialog = ({ open, onClose, onConfirm }) => {
    return (
        <Dialog open={open} onClose={onClose}>
            <DialogTitle>Xóa banner?</DialogTitle>

            <DialogContent>
                <Typography>
                    Xác nhận xóa Banner này ? Không thể hoàn tác.
                </Typography>
            </DialogContent>

            <DialogActions>
                <Button onClick={onClose}>
                    Hủy
                </Button>

                <Button
                    color="error"
                    variant="contained"
                    onClick={onConfirm}
                >
                    Xóa
                </Button>
            
            </DialogActions>
        </Dialog>

    );
};

export default ConfirmDeleteDialog;
