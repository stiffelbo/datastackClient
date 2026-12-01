import React, { useEffect } from 'react';
import { useParams } from "react-router-dom";
//Hooks
import useEntity from '../../hooks/useEntity';

// Comp
import BaseEntityDashboard from '../../components/dashboard/BaseEntityDashboard';
import JiraIssueProductionTaskPage from './JiraIssueProductionTaskPage';

const entityName = 'JiraIssueProductionTasks';
const basePath = "/jiraissueproductiontasks";
const endpoint = '/jira_issue_production_tasks/';

const Dashboard = () => {
    const { id, tab } = useParams();
    //tutaj useQueryContext...czy jakos tak i mam query
    const query = {};
    const entity = useEntity({ entityName, endpoint, initialId : id ? Number(id) : null, query: {...query} });
    
    return (
        <BaseEntityDashboard
            renderPage={(props) => <JiraIssueProductionTaskPage entity={entity} entityName={entityName} {...props} />}
            entity={entity}
            entityName={entityName}
            basePath={basePath}
            listProps={{rowHeight: 120}}
            refreshId={true}
        />
    );
};

export default Dashboard;
