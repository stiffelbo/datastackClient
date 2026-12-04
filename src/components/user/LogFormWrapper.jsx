import React, { useState } from "react";

import { Box, ToggleButton, ToggleButtonGroup } from "@mui/material";

import AssignmentOutlinedIcon from "@mui/icons-material/AssignmentOutlined";
import PrecisionManufacturingOutlinedIcon from "@mui/icons-material/PrecisionManufacturingOutlined";

import LogForm from "../logForm/LogForm";
import { REFERENCES } from "../logForm/utils";

const LogFormWrapper = () => {
    const [reference, setReference] = useState(REFERENCES.JIRA);

    const handleChange = (_, value) => {
        if (value !== null) {
            setReference(value);
        }
    };

    return (
        <Box sx={{ width: "100%" }}>
            <ToggleButtonGroup
                value={reference}
                exclusive
                onChange={handleChange}
                size="small"
                color="primary"
            >
                <ToggleButton
                    value={REFERENCES.JIRA}
                    sx={{ gap: 1, px: 3, textTransform: "none" }}
                >
                    <AssignmentOutlinedIcon fontSize="small" />
                    Projekty Jira
                </ToggleButton>

                <ToggleButton
                    value={REFERENCES.PRODUCT_ORDER}
                    sx={{ gap: 1, px: 3, textTransform: "none" }}
                >
                    <PrecisionManufacturingOutlinedIcon fontSize="small" />
                    Projekty DS - GEM
                </ToggleButton>
            </ToggleButtonGroup>

            <LogForm
                key={reference}
                reference={reference}
            />
        </Box>
    );
};

export default LogFormWrapper;