import React, { useEffect } from 'react';

//Hooks
import useEntity from '../../hooks/useEntity';

// Comp
import BaseEntityDashboard from '../../components/dashboard/BaseEntityDashboard';
import QCTypePage from './QCTypePage';

const entityName = "QCTypes";
const basePath = "/qctypes";
const endpoint = "/qc_defect_types/";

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
