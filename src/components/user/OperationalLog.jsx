import React, { useEffect } from 'react';

//Hooks
import useEntity from '../../hooks/useEntity';

// Comp
import PowerTable from '../powerTable/powerTable';
import RenderLink from '../../pages/jiraIssue/RenderLink';

const OperationLog = ({entityName, endpoint, height = null, issue = {}, productOrder = {}, query = {}, label = "", onChange = null}) => {

    const issueId = issue?.id;
    const poId = productOrder?.id;

    const effectiveQuery = {...query};
    const schemaQuery = {};
    if(issueId) {
        effectiveQuery.issue_id = issueId;
        schemaQuery.issue_id = issueId;
    }
    if(poId) {
        effectiveQuery.product_order_id = poId;
        schemaQuery.product_order_id = poId;
    }

    const entity = useEntity({ entityName, endpoint, query: effectiveQuery, schemaQuery : schemaQuery});

    useEffect(() => {
        entity.refresh();
    }, [entityName, endpoint, issueId, poId]);

    const effectiveHeight = height ? height - 36 : window.innerHeight - 166;

    const columns = entity.schema.columns.map(c => {
            if(c?.field === "issue_id") {
                return {...c, renderCell : params => <RenderLink id={params.value} title="otwórz w nowym oknie" />}
            }else{
                return c;
            }
        });
    
    entity.schema.columns = columns;

    const handleUpdateField = async ({id, field, value}) => {
        await entity.updateField({id, field, value});
        if(onChange){
            onChange();
        }
    };

    const initialForm = {};
    if(issueId){
        initialForm.issue_id = issueId;
    }
    if(poId){
        initialForm.product_order_id = poId;
    }

    return (
        <PowerTable
            entityName={entityName}
            width={window.innerWidth}
            height={effectiveHeight}
            rowHeight={45}
            loading={entity.loading}
            data={entity.rows}
            columnSchema={entity.schema.columns}

            addFormSchema={entity.schema.addForm}
            addFormInitialValues={initialForm}
            bulkEditFormSchema={entity.schema.bulkEditForm}
            importSchema={null}

            onRefresh={entity.refresh}
            onPost={entity.create}
            onEdit={handleUpdateField}
            onUpload={null}
            onBulkEdit={entity.updateMany}
            onDelete={(id) => entity.remove(id)} //zapytaj najpierw czy na pewno chcesz usunąć
            onBulkDelete={null}

            error={entity.error}
            clearError={entity.clearError}

            selected={null}
            onSelect={null}
            selectedItems={null}
            onSelectItems={null}
        />
    );
};

export default OperationLog;
