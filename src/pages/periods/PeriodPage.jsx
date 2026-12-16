// pages/Employees/PeriodPage.jsx
import React from 'react';
import BaseEntityPage from '../../components/dashboard/BaseEntityPage';

//Pages
import PeriodDetails from './PeriodDetails';
import PeriodEmployeesCosts from './PeriodEmployeesCosts';

const PeriodPage = ({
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
      key: 'details',
      label: 'Edycja',
      pageKey: 'period.details', // klucz z rejestru stron
      component: <PeriodDetails id={id} row={row} entity={entity} rwd={rwd} dashboard={dashboard} />,
    },
    {
      key: 'pec',
      label: 'Koszty Pracowników',
      pageKey: 'period.employees_costs', // klucz z rejestru stron
      component: <PeriodEmployeesCosts id={id} row={row} entity={entity} rwd={rwd} dashboard={dashboard} />,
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
      heightSpan={190}
      headerFields={['description']}
    />
  );
};

export default PeriodPage;
