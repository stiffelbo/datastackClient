import React from "react";

import useEntity from "../../hooks/useEntity";
import { EntitySyncMode } from "../../hooks/useEntity";

import QCManager from "../qc/QCManager/QCManager";
import useQCFiles from "../qc/QCManager/useQCFiles";

const ProductOrderQC = ({ id, row, entity, rwd, dashboard }) => {

    const qcEntity = useEntity({
        entityName: "ProductOrderQC",
        endpoint: "/qc_defects/",
        query: {
            product_order_id: id,
        },
        schemaQuery: {
            product_order_id: id,
        },
        apiConfig: {
            action: {
                sync: EntitySyncMode.CHANGES,
            },
        },
    });

    const filesEntity = useQCFiles();

    const context = {
        id,
        name: row.label,
        isActive: Boolean(Number(row.is_active)),
        type: "po",
    };

    return (
        <QCManager
            key={id}
            entity={qcEntity}
            filesEntity={filesEntity}
            context={context}
            initialForm={{ product_order_id: id }}
            height={rwd.height - 230}
        />
    );
};

export default ProductOrderQC;