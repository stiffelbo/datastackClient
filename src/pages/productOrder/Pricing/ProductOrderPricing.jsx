import React from "react";

import ProductOrderPricingContent from './ProductOrderPricingContent';

const ProductOrderPricing = ({ id, row, rwd, entity }) => {
    if (!id || !row) return null;

    return <ProductOrderPricingContent key={id} id={id} row={row} rwd={rwd} productOrderEntity={entity} />;
};

export default ProductOrderPricing;