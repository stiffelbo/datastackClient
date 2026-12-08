import { alpha } from "@mui/material/styles";

export const createGetQCRowStyles = (theme) => (row) => {
    const palette = theme.palette;

    if (Number(row.is_active) === 0) {
        return {
            backgroundColor: alpha(palette.text.primary, 0.08),
            color: palette.text.disabled,
        };
    }

    switch (row.approval_status) {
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