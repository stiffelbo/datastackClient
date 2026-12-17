export const makeUid = (len = 8) => {
  const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789";
  return Array.from(
    { length: len },
    () => chars[Math.floor(Math.random() * chars.length)]
  ).join("");
};

/**
 * @typedef {Object} JiraTaskDto
 * @property {number|null} id
 * @property {string|null} jiraId
 * @property {string|null} jiraKey
 * @property {string|null} jiraParentKey
 * @property {string|null} jiraUrl
 * @property {string|null} jiraProjectLabel
 * @property {string|null} name
 * @property {string|null} status
 * @property {string|null} productGroup
 */

/**
 * @param {any} response
 * @returns {JiraTaskDto|null}
 */
export function mapJiraTaskResponseToDto(response) {
  if (!response || typeof response !== 'object') return null;

  const raw = { ...(response.existing ?? {}), ...(response.data ?? {}) };

  return {
    genId: raw.genId ?? response.genId ?? makeUid(),

    id: response.id ?? raw.id ?? null,
    jiraId: raw.jira_id ?? raw.jiraId ?? null,
    jiraKey: raw.jira_key ?? raw.jiraKey ?? null,
    jiraParentKey: raw.jira_parent_key ?? raw.jiraParentKey ?? null,
    jiraUrl: raw.jira_url ?? raw.jiraUrl ?? null,
    jiraProjectLabel: raw.jira_project_label ?? raw.jiraProjectLabel ?? null,
    name: raw.name ?? null,
    status: raw.status ?? null,
    productGroup: raw.product_group ?? raw.productGroup ?? null,
    qtyToDo: raw.qty_to_do ?? raw.qtyToDo ?? null,
    tasks: raw.tasks ?? [],
    report: raw.report ?? {
      quantity: null,
      quantityGood: null,
      quantityScrap: null,
      dividerFactor : 1,
      is_rework: false,
      productionTaskId: null,
      remarks: '',
      requiresQuantity: true,
      requiresRemarks: false,
    },
  };
}

/**
 * @param {JiraTaskDto} task
 */
export function getTaskIdentity(task) {
    return task?.jiraId ?? task?.id ?? task?.jiraKey ?? null;
}

function assertProductionTasks({ tasks = [], productionTasksProcesses }) {
    console.log("Dozwolone procesy:", productionTasksProcesses);
    const processIds = new Set(
        productionTasksProcesses
            .map(p => Number(p?.id ?? p))
            .filter(id => Number.isInteger(id) && id > 0)
    );


    return tasks.map(task => {
        const processId = Number(task.process_id);
        const canReport = processIds.has(processId);

        console.log({
            taskId: task.id,
            processId,
            canReport,
        });

        return {
            ...task,
            canReport,
        };
    });
}

export function mapProductOrderToDto({data, productionTasksProcesses = []}) {
    if (!data || typeof data !== 'object') return null;
    return {
        genId: data.genId ?? makeUid(),

        id: data.id ?? null,
        productId: data.product_id ?? null,
        realizationNo: data.realization_no ?? null,

        key: data.order_number ?? null,
        name: data.design ?? data.label ?? null,
        statusId: data.status_id ?? null,
        productGroup: data.productType ?? null,
        qtyToDo: data.qty_ordered ?? null,

        isActive: Boolean(Number(data.is_active)),
        structureId: data.structure_id ?? null,
        deadline: data.deadline ?? null,
        contentCode: data.content_code ?? null,

        numismaticId: data.numismatic_id ?? null,
        coinCode: data.coinCode ?? null,
        profileUrl: data.profileUrl ?? null,
        tasks: assertProductionTasks({tasks: data.tasks ?? [], productionTasksProcesses : productionTasksProcesses}),
        report: data.report ?? {
            quantity: null,
            quantityGood: null,
            quantityScrap: null,
            dividerFactor: 1,
            is_rework: false,
            productionTaskId: null,
            remarks: '',
            requiresQuantity: true,
            requiresRemarks: false,
        },
    };
}