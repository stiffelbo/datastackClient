import React, { useEffect } from 'react';

//Hooks
import useEntity from '../../hooks/useEntity';

// Comp
import BaseEntityDashboard from '../../components/dashboard/BaseEntityDashboard';
import QCTypePage from './QCPage';

const entityName = "QC";
const basePath = "/qcdefects";
const endpoint = "/qc_defects/";

const Dashboard = () => {
    
    const entity = useEntity({ entityName, endpoint });
    
    return (
        <BaseEntityDashboard
            renderPage={(props) => <QCTypePage entity={entity} entityName={entityName} {...props} />}
            entity={entity}
            entityName={entityName}
            basePath={basePath}
        />
    );
};

export default Dashboard;
