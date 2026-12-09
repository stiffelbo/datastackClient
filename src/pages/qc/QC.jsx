import React, { useEffect } from 'react';

//Hooks
import useEntity from '../../hooks/useEntity';
import { createGetQCRowStyles } from "./QCManager/utils/getQCRowStyles";
import { useTheme } from "@mui/material/styles";

// Comp
import BaseEntityDashboard from '../../components/dashboard/BaseEntityDashboard';
import QCTypePage from './QCPage';

const entityName = "QC";
const basePath = "/qcdefects";
const endpoint = "/qc_defects/";

const Dashboard = () => {
    
    const entity = useEntity({ entityName, endpoint });
    const theme = useTheme();

    const getRowStyles = createGetQCRowStyles(theme);
    return (
        <BaseEntityDashboard
            renderPage={(props) => <QCTypePage entity={entity} entityName={entityName} {...props} />}
            entity={entity}
            entityName={entityName}
            basePath={basePath}
            listProps={{getRowStyles : getRowStyles}}
        />
    );
};

export default Dashboard;
