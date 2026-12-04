import {
    REFERENCES,
    toStringOrNull,
    toIntOrNull,
    toNumberOrNull,
} from "../utils";

export function outputLogDto({
    reference = REFERENCES.JIRA,
    task,
    employee,
    process,

    workDate = null,
    structureId = null,
    periodId = null,

    productionTaskId = null,
    fromProductionTaskId = null,

    movementType = "produce_good",
    qty = null,

    remarks = null,
}) {
    const isJira = reference === REFERENCES.JIRA;
    const isProductOrder = reference === REFERENCES.PRODUCT_ORDER;

    return {
        work_date: toStringOrNull(workDate),
        task: toStringOrNull(isProductOrder ? task?.key : task?.jiraKey ?? task?.key ?? task?.task),

        employee_id: toIntOrNull(employee?.id),
        process_id: toIntOrNull(process?.id),
        structure_id: toIntOrNull(structureId),

        qty: toNumberOrNull(qty) ?? 0,
        movement_type: toStringOrNull(movementType) ?? "produce_good",
        remarks: toStringOrNull(remarks),

        issue_id: isJira ? toIntOrNull(task?.id ?? task?.issue_id) : null,
        product_order_id: isProductOrder ? toIntOrNull(task?.id ?? task?.product_order_id) : null,

        production_task_id: toIntOrNull(productionTaskId),
        from_production_task_id: toIntOrNull(fromProductionTaskId),
    };
}