import React, { useState, useEffect } from 'react';
import { Box, Alert, Divider } from '@mui/material';
import useEntity from '../../../hooks/useEntity.js';
import { useForm } from "../../../components/powerTable/form/useForm.js";
import { normalizeSchema } from "../../../components/powerTable/form/schemaUtils.js";
import { validatorDefault } from "../../../components/powerTable/form/validator.js";
import { createRenderInput } from "../../../components/common/RenderInput.jsx";

import ProductOrderPricingForm from './ProductOrderPricingForm.jsx';
import useConfigurator from '../../../components/configurator/useConfigurator.js';
import Configurator from '../../../components/configurator/Configurator.jsx';
import PricingConfiguratorItem from './PricingConfiguratorItem.jsx';
import { toPricingContext, toPricingItems } from './pricingDto.js';
import PricingContextForm from './PricingContextForm.jsx'
import PricingItems from './PricingItems.jsx';
import pricingConfig from './pricingConfig.js';
import usePricing from './usePricing.js';

const config = {
    group: {
        layout: 'columns',
        padding: 0.5,
        headerPadding: 0.5,
        order: ['Service', 'Full', 'Obverse', 'Reverse'],
        fontSize: 13,
        gap: 0.5,
    },

    subgroup: {
        layout: 'rows',
        padding: 0.5,
        headerPadding: 0.25,
        fontSize: 12,
        gap: 0.5,
    },

    metaGroup: {
        layout: 'rows',
        padding: 0.5,
        headerPadding: 0.25,
        fontSize: 11,
        gap: 0.25,
    },

    item: {
        layout: 'rows',
        renderer: 'pricing',
        width: '100%',
        height: 28,
        padding: 0.5,
        fontSize: 11,
        secondaryFontSize: 10,
        gap: 0.25,
    },
};

const renderers = { pricing: PricingConfiguratorItem };

const createConfiguratorItems = rows => {
    const codes = new Set();
    const ids = new Set();
    const duplicates = [];
    const items = [];
    for (const item of rows) {
        const reason = !item.code ? 'Missing code' : codes.has(item.code) ? 'Duplicate code' : ids.has(item.id) ? 'Duplicate ID' : null;
        if (reason) {
            duplicates.push({ ...item, reason });
            continue;
        }
        codes.add(item.code);
        ids.add(item.id);
        items.push({ id: item.id, code: item.code, label: item.name, group: item.category ?? item.side, subgroup: item.group_name ?? item.type, metaGroup: item.subgroup ?? undefined, exclusiveGroup: item.exclusive_group?.trim() || null, color: item.color_hex, description: item.description, data: item });
    }
    //if (duplicates.length) console.table(duplicates);
    return items;
};

const getPricingFormData = row => {
    return {
        price_list_id: row.price_list_id,
        content_code: row.content_code ?? '',
        invoice_number: row.invoice_number ?? '',
        ro_nr: row.ro_nr ?? '',
        qty_invoiced: row.qty_invoiced ?? null,
        design_price: row.design_price ?? 0,
        setup_price: row.setup_price ?? 0,
        unit_price: row.unit_price ?? 0,
        unit_discount: row.unit_discount ?? 0,
        conversion_rate: row.conversion_rate ?? 1,
        price_remarks: row.price_remarks ?? '',
        currency: row.currency ?? '',
        pricing: row.pricing ?? null,
        is_gmi: Number(row.is_gmi ?? 0),
    };
};

const getPricingContextData = row => {
    return {
        quantity: Number(row.qty_ordered ?? 0),
        quantityInvoiced: Number(row.qty_invoiced ?? 0),
        diameter: Number(row.coinDiameter ?? 0),
        stamp: row.coinStrike ?? '',
        realizationNo: Number(row.realization_no ?? 1),
        highRelief: false,
        elaborated: false,
        designPrice: Number(row.design_price ?? 0),
        manualDiscount: Number(row.unit_discount ?? 0),
        conversionRate: Number(row.conversion_rate ?? 1),
        currency: row.currency ?? '',
        gmi: Number(row.is_gmi) === 1,
    };
};

const ProductOrderPricingContent = ({ id, row, rwd, productOrderEntity }) => {
    if (!id || !row) return null;
    if (!(Number(row.price_list_id) > 0)) return <Alert severity="info">Wybierz cennik.</Alert>;

    const [context, setContext] = useState(() => getPricingContextData(row));

    useEffect(()=>{
        setContext(getPricingContextData(row));
    }, [row]);

    const handleContextChange = (field, value) => {
        setContext(previous => {
            return { ...previous, [field]: value };
        });
    };

    const orderPricing = useEntity({ entityName: 'ProductOrderPricingContext', endpoint: 'product_order_pricing', schemaQuery: { id: id }, schemaOnly: true });
    const schema = normalizeSchema(orderPricing.schema.editForm.schema);
    const form = useForm({
        data: getPricingFormData(row),
        schema,
        mode: "edit",
        validator: validatorDefault,
        onSubmit: data => productOrderEntity.update(id, data),
        sendFormData: false,
        addons: null,
    });

    const priceListId = Number(form.getValue('price_list_id')) || null;
    const currency = String(form.getValue('currency') ?? '');

    const pricelistItems = useEntity({
        entityName: 'ProductOrderPricing',
        endpoint: 'price_list_items',
        query: { price_list_id: priceListId },
        schemaOnly: !priceListId,
    });

    const configItems = createConfiguratorItems(
        (pricelistItems.rows ?? []).filter(item => Number(item.price_list_id) === priceListId)
    );

    const configurator = useConfigurator({
        items: configItems,
        config,
        initialContent: row.content_code ?? ''
    });

    const pricingContext = toPricingContext({
        ...context,
        priceListId,
        currency,
    });

    const pricing = usePricing({
        items: toPricingItems(configurator.selectedItems),
        context: pricingContext,
        config: pricingConfig,
        initialOverrides: row.pricing || ''
    });

    const handleContextReset = () => {
        configurator.actions.loadString(row.content_code);
        setContext(getPricingContextData(row));
    };

    const handleCopy = ({field, value}) => {
        form.setField(field, value);
    }

    return (
        <Box sx={{ height: rwd.height - 220, overflow: 'auto', p: 1, boxSizing: 'border-box' }}>
            <Box sx={{
                display: 'grid',
                gridTemplateColumns: {
                    xs: 'minmax(0, 1fr)',
                    md: 'repeat(3, minmax(0, 1fr))',
                },
                gap: 1,
                alignItems: 'start',
            }}>
                <ProductOrderPricingForm form={form}/>
                <PricingContextForm
                    context={context}
                    onChange={handleContextChange}
                    onReset={handleContextReset}
                />
                <PricingItems
                    pricing={pricing}
                    onRemove={configurator.actions.deselect}
                    onCopy={handleCopy}
                />
            </Box>

            <Divider sx={{ my: 1 }} />

            <Configurator configurator={configurator} renderers={renderers} />
        </Box>
    );
};

export default ProductOrderPricingContent;
