import React from "react";

import { Box } from "@mui/material";

import useEntity from "../../hooks/useEntity";
import PowerTable from "../../components/powerTable/powerTable";
import { pecDto, pecSchema } from "../periodsEmployeesCosts/pecDto";

const PeriodEmployeesCosts = ({
    id,
    row,
    entity,
    rwd,
    dashboard,
}) => {
    const query = {period_id : id};
    const entityName = 'Period'+id+'EmployeesCosts';
    const endpoint = 'periods_employees_costs';

    const pecEntity = useEntity({entityName, endpoint, query, schemaQuery: {period_id: id}});

    const handleUpload = (rows) => {
        pecpecEntity.upload(rows.map(r => ({...r, period_id: id})));
    }



    const height = rwd.height - 190;
    return <PowerTable
      entityName={entityName}
      width={"100%"}
      height={height}
      rowHeight={60}
      loading={pecEntity.loading}
      data={pecDto(pecEntity.rows)}
      columnSchema={[...pecEntity.schema.columns, ...pecSchema()]}
      schemaVersion={pecEntity.schemaVersion}

      addFormSchema={pecEntity.schema.addForm}
      bulkEditFormSchema={pecEntity.schema.bulkEditForm}
      importSchema={pecEntity.schema.importSchema}

      onRefresh={pecEntity.refresh}
      onPost={pecEntity.create}
      onEdit={pecEntity.updateField}
      onUpload={pecEntity.upload}
      onBulkEdit={pecEntity.updateMany}
      onDelete={pecEntity.remove}
      onBulkDelete={pecEntity.removeMany}

      error={pecEntity.error}
      clearError={pecEntity.clearError}
    />
}

export default PeriodEmployeesCosts;