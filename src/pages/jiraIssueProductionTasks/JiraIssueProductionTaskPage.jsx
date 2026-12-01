import React from 'react';
import BaseEntityPage from '../../components/dashboard/BaseEntityPage';

import JiraIssueProductionTaskDetails from './JiraIssueProductionTaskDetails';
import JiraIssueProductionTaskTools from './JiraIssueProductionTaskTools';
import JiraIssueProductionTaskMaterials from './JiraIssueProductionTaskMaterials';
import JiraIssueProductionTaskReports from './JiraIssueProductionTaskReports';

const JiraIssueProductionTaskPage = ({
  entityName,
  entity,
  dashboard,
  rwd,
  id,
  row,
  rows,
  schema,
  onChangeId,
}) => {
  const { tab, setTab } = dashboard;

  // tu definicje tabsów i propsy dla subkomponentów
  const tabs = [
        {
          key: 'jira_issue_production_task_details',
          label: 'Szczegóły',
          pageKey: 'jira_issue_production_task.details',
          component: <JiraIssueProductionTaskDetails id={id} row={row} entity={entity} rwd={rwd} dashboard={dashboard}/>,
        },
        {
          key: 'jira_issue_production_task_reports',
          label: 'Raporty',
          pageKey: 'jira_issue_production_task.reports',
          component: <JiraIssueProductionTaskReports id={id} row={row} entity={entity} rwd={rwd} dashboard={dashboard}/>,
        },
        {
          key: 'jira_issue_production_task_tools',
          label: 'Narzędzia',
          pageKey: 'jira_issue_production_task.tools',
          component: <JiraIssueProductionTaskTools id={id} row={row} entity={entity} rwd={rwd} dashboard={dashboard}/>,
        },
        {
          key: 'jira_issue_production_task_materials',
          label: 'Materiały',
          pageKey: 'jira_issue_production_task.materials',
          component: <JiraIssueProductionTaskMaterials id={id} row={row} entity={entity} rwd={rwd} dashboard={dashboard}/>,
        },
  ];

  return (
    <BaseEntityPage
      entityName={entityName}
      id={id}
      rows={rows}
      row={row}
      onChangeId={onChangeId}
      tabs={tabs}
      tab={tab}
      setTab={setTab}
      rwd={rwd}
      heightSpan={entity.heightSpan}
      headerFields={[]}
    />
  );
};

export default JiraIssueProductionTaskPage;
