import React, {useEffect} from 'react';
import useEntity from '../../hooks/useEntity';
import BaseEntityDashboard from '../../components/dashboard/BaseEntityDashboard';

import {pecDto, pecSchema} from '../periodsEmployeesCosts/pecDto';
import PecHoursCell from './PecHoursCell';
import PeriodsEmployeesCostsPage from './PeriodsEmployeesCostsPage';

const entityName = "PeriodsEmployeesCosts";
const basePath = "/pec";
const endpoint = "/periods_employees_costs/";

const PeriodsEmployeesCosts = () => {
    const entity = useEntity({ entityName, endpoint, processRows: pecDto });
    return (
        <BaseEntityDashboard
            renderPage={ props => <PeriodsEmployeesCostsPage entity={entity} entityName={entityName} {...props} />}
            entity={entity}
            entityName={entityName}
            basePath={basePath}
            listProps={{rowHeight : 120}}
        />
    );
};

export default PeriodsEmployeesCosts;