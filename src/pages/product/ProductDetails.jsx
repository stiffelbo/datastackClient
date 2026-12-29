import React, { useState, useEffect } from 'react';

//Mui
import { Stack } from '@mui/material';

import http from '../../http';
import { getTree } from '../../utils/getTree';
import useEntity from '../../hooks/useEntity';

import PowerTable from '../../components/powerTable/powerTable';
import FormTemplate from '../../components/powerTable/form/formTemplate';

import ProductForm from './ProductForm';
import ProductContent from './ProductContent';
import ProductActivityThread from './ProductActivityThread';
import NumismaticInfo from '../numismatics/NumismaticsInfo';
import QuickLogFormButton from '../../components/logForm/quickLogForm/QuickLogFormButton';



const ProductDetails = ({ id, row, entity, rwd, dashboard }) => {;
    const onCancel = () => {
        dashboard.setCurrentId(null);
        dashboard.setTab(null);
    }

    const entityName = "ProductActivity";
    const basePath = "/product_activity";
    const endpoint = "/product_activity/";

    const productOrderEntity = useEntity({entityName: 'ProductProdcutOrders', endpoint : 'product_order', query: {product_id : id, withTasks : true}});
    const activeProductOrders = productOrderEntity.rows.filter(i => i.is_active);
    const activityEntity = useEntity({ entityName: entityName, endpoint: endpoint, schemaQuery: { id: id }, query: { id: id }, itemId: id, reload: true });
    const handleSubmit = async (id, data) => {
        await entity.update(id, data);
        activityEntity.refresh();
    }

    const renderQuickLog = () => {
        if(activeProductOrders.length){
            const order = activeProductOrders[0];
            if(order?.id){
                return <QuickLogFormButton reference="product_order" reportItem={order} label={`Raportuj do zamówienia: ${order?.id}`}/> 
            }
        }
    } 

    return (
        <Stack
            spacing={3}
            sx={{
                width: '100%',
                maxWidth: '100%',
                minWidth: 0,
            }}
        >
            <ProductForm
                id={id}
                data={row}
                schema={entity.schema.editForm.schema}
                onSubmit={handleSubmit}
                loading={entity.loading}
                entity={entity}
            />

            {row?.numismatic_id && (
                <NumismaticInfo id={row.numismatic_id} />
            )}

            <PowerTable
                entityName="ProductTree"
                data={getTree(entity.rows, id)}
                height={300}
                treeConfig={{
                    enabled: true,
                    parentField: 'parent_id',
                    idField: 'id',
                    rootValue: null,
                }}
                onSelect={dashboard.setCurrentId}
                selected={dashboard.currentId}
                enableExport={false}
                onRefresh={null}
            />
            {renderQuickLog()}

            <ProductActivityThread
                product={row}
                entity={entity}
                activityEntity={activityEntity}
            />
        </Stack>
    );

}

export default ProductDetails;