import React from "react";

import { Box } from "@mui/material";

import useEntity from "../../hooks/useEntity";
import PowerTable from "../../components/powerTable/powerTable";

const PeriodEmployeesCosts = ({
    id,
    row,
    entity,
    rwd,
    dashboard,
}) => {
    const query = {period_id : id};
    const schemaQuery = {period_id : id};
    const entityName = 'PeriodEmployeesCosts';
    const endpoint = 'periods_employees_costs';

    const pecEntity = useEntity({entityName, endpoint, query, schemaQuery});

    const height = rwd.height -100;
    return <Box sx={{height}}>
        <PowerTable 
            entityName={entityName}
            loading={pecEntity.loading}
            data={pecEntity.rows}
            columnSchema={pecEntity.schema.columns}
            importSchema={pecEntity.schema.importSchema}
            onEdit={pecEntity.update}
            onRefresh={pecEntity.onRefresh}
            onUpload={pecEntity.upload}
            height={height}
        />
        </Box>
}

export default PeriodEmployeesCosts;