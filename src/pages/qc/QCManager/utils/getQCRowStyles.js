import { alpha } from "@mui/material/styles";

export const createGetQCRowStyles = (theme) => (row) => {
    const palette = theme.palette;

    switch (row.approval_status) {
        case "pending":
            return {
                backgroundColor: alpha(palette.info.main, 0.10),
            };

        case "approved":
            return {
                backgroundColor: alpha(palette.success.main, 0.08),
            };

        case "partially_approved":
            return {
                backgroundColor: alpha(palette.warning.main, 0.12),
            };

        case "rejected":
            return {
                backgroundColor: alpha(palette.error.main, 0.08),
            };

        default:
            return {};
    }
};