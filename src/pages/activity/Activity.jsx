import React, { useEffect } from 'react';
import { useParams } from "react-router-dom";
//Hooks
import useEntity from '../../hooks/useEntity';

// Comp
import BaseEntityDashboard from '../../components/dashboard/BaseEntityDashboard';

const entityName = "Activity";
const basePath = "/activity";
const endpoint = "/user_activity/";

const Activity = () => {
    const entity = useEntity({ endpoint, entityName });
    
    return (
        <BaseEntityDashboard
            renderPage={null}
            entity={entity}
            entityName={entityName}
            basePath={basePath}
        />
    );
};

export default Activity;
