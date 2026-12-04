import {
    REFERENCES,
    toStringOrNull,
    toIntOrNull,
    toBool01,
    toNumberOrNull,
} from "../utils";

export function materialLogDto({
    reference = REFERENCES.JIRA,
    task,
    process,
    material,

    workDate = null,
    structureId = null,
    employee = null,

    productionTaskId = null,
    fromProductionTaskId = null,

    isRepair = false,
    isPlan = false,
    isActive = true,

    movementType = "produkcja",
    qty = null,

    remarks = null
}) {
    const isJira = reference === REFERENCES.JIRA;
    const isProductOrder = reference === REFERENCES.PRODUCT_ORDER;

    return {
        work_date: toStringOrNull(workDate),
        task: toStringOrNull(isProductOrder ? task?.key : task?.jiraKey ?? task?.key ?? task?.task),
        employee_id: toIntOrNull(employee?.id),
        resource_id: toIntOrNull(material?.id ?? material?.resource_id),
        process_id: toIntOrNull(process?.id),
        structure_id: toIntOrNull(structureId),
        qty: toNumberOrNull(qty) ?? 0,
        movement_type: toStringOrNull(movementType) ?? "produkcja",
        is_repair: toBool01(isRepair),
        remarks: toStringOrNull(remarks),
        is_active: toBool01(isActive),
        is_plan: toBool01(isPlan),

        issue_id: isJira ? toIntOrNull(task?.id ?? task?.issue_id) : null,
        product_order_id: isProductOrder ? toIntOrNull(task?.id ?? task?.product_order_id) : null,

        production_task_id: toIntOrNull(productionTaskId),
        from_production_task_id: toIntOrNull(fromProductionTaskId),
    };
}