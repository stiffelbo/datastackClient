import React from "react";

import {
    Dialog,
    DialogTitle,
    DialogContent,
    IconButton,
    Stack,
    Typography,
} from "@mui/material";

import MoreTimeOutlinedIcon from "@mui/icons-material/MoreTimeOutlined";
import CloseIcon from "@mui/icons-material/Close";

import LogForm from "../LogForm";

const QuickLogForm = ({
    reportItem = null,
    reference,
    onClose,
}) => {
    return (
        <Dialog
            open
            onClose={onClose}
            maxWidth={false}
            slotProps={{
                paper: {
                    sx: {
                        width: "80vw",
                        maxWidth: "80vw",
                    },
                },
            }}
        >
            <DialogTitle>
                <Stack direction="row" spacing={1} alignItems="center">
                    <MoreTimeOutlinedIcon color="primary" />

                    <Typography variant="h6" component="span" sx={{ flex: 1 }}>
                        Raportuj czas pracy
                    </Typography>

                    <IconButton size="small" onClick={onClose} aria-label="Zamknij">
                        <CloseIcon />
                    </IconButton>
                </Stack>
            </DialogTitle>

            <DialogContent dividers>
                <LogForm
                    initialTasks={[reportItem]}
                    reference={reference}
                />
            </DialogContent>
        </Dialog>
    );
};

export default QuickLogForm;