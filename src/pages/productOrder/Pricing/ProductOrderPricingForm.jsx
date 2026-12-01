import React from "react";

import {
    Box,
    Paper,
    Stack,
    Typography,
    Divider,
    Collapse,
    IconButton,
    CircularProgress,
} from "@mui/material";

import { createRenderInput } from "../../../components/common/RenderInput";

const grid = columns => ({
    display: "grid",
    gridTemplateColumns: {
        xs: "minmax(0, 1fr)",
        sm: `repeat(${Math.min(columns, 2)}, minmax(0, 1fr))`,
        lg: `repeat(${columns}, minmax(0, 1fr))`,
    },
    gap: 1.25,
    alignItems: "start",
});

const fieldSx = {
    minWidth: 0,
    "& .MuiInputBase-root": {
        fontSize: 12.5,
    },
    "& .MuiInputLabel-root": {
        fontSize: 12.5,
    },
};

const ProductOrderPricingForm = ({form}) => {
    
    const renderInput = createRenderInput(form, {mb: 1});

    return <Box>
        {renderInput('content_code')}
        {renderInput('design_price')}
        {renderInput('setup_price')}
        {renderInput('unit_price')}
        {renderInput('price_remarks')}
        {renderInput('ro_nr')}
        {renderInput('invoice_number')}
        {renderInput('qty_invoiced')}
    </Box>
}

export default ProductOrderPricingForm;