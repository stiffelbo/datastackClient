import React, { useState } from "react";

import { Button, IconButton, Tooltip } from "@mui/material";
import MoreTimeOutlinedIcon from "@mui/icons-material/MoreTimeOutlined";

import QuickLogForm from "./QuickLogForm";

const QuickLogFormButton = ({
    label = "Raportuj czas",
    iconOnly = false,
    disabled = false,
    size = "small",
    variant = "outlined",
    color = "primary",
    sx,
    ...formProps
}) => {
    const [open, setOpen] = useState(false);

    const handleOpen = (event) => {
        event.stopPropagation();
        setOpen(true);
    };

    return (
        <>
            {iconOnly ? (
                <Tooltip title={label}>
                    <span>
                        <IconButton
                            size={size}
                            color={color}
                            disabled={disabled}
                            onClick={handleOpen}
                            aria-label={label}
                            sx={sx}
                        >
                            <MoreTimeOutlinedIcon fontSize="small" />
                        </IconButton>
                    </span>
                </Tooltip>
            ) : (
                <Button
                    size={size}
                    variant={variant}
                    color={color}
                    disabled={disabled}
                    startIcon={<MoreTimeOutlinedIcon />}
                    onClick={handleOpen}
                    sx={sx}
                >
                    {label}
                </Button>
            )}

            {open && (
                <QuickLogForm
                    {...formProps}
                    onClose={() => setOpen(false)}
                />
            )}
        </>
    );
};

export default QuickLogFormButton;