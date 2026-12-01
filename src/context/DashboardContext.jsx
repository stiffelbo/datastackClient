import React, { createContext, useContext, useState, useCallback } from 'react';

const DashboardContext = createContext(null);

const defaultEntityState = {
  currentId: null,
  viewMode: 'table',
  fullscreen: false,
  tab: 'details',
  filters: {},
};

export const DashboardProvider = ({ children }) => {
  const [entitiesState, setEntitiesState] = useState({});

  const updateEntityState = useCallback((entityName, partial) => {
    setEntitiesState(prev => {
      const prevState = prev[entityName] || defaultEntityState;
      const nextPartial = typeof partial === 'function'
        ? partial(prevState)
        : partial;

      return {
        ...prev,
        [entityName]: {
          ...prevState,
          ...nextPartial,
        },
      };
    });
  }, []);

  const value = {
    entitiesState,
    updateEntityState,
  };

  return (
    <DashboardContext.Provider value={value}>
      {children}
    </DashboardContext.Provider>
  );
};

export const useDashboard = (entityName) => {
  const ctx = useContext(DashboardContext);

  if (!ctx) {
    throw new Error('useDashboard must be used within <DashboardProvider>');
  }

  const state = ctx.entitiesState[entityName] || defaultEntityState;

  // CURRENT ID
  const setCurrentId = (currentId) =>
    ctx.updateEntityState(entityName, {
      currentId,
      ...(currentId == null ? { fullscreen: false } : {}),
    });

  // VIEW MODE
  const setViewMode = (viewMode) =>
    ctx.updateEntityState(entityName, { viewMode });

  // FULLSCREEN
  const setFullscreen = (fullscreen) =>
    ctx.updateEntityState(entityName, { fullscreen });

  const toggleFullscreen = () =>
    ctx.updateEntityState(entityName, prev => ({
      fullscreen: !prev.fullscreen,
    }));

  // TAB
  const setTab = (tab) =>
    ctx.updateEntityState(entityName, { tab });

  // FILTERS
  const setFilters = (filters) =>
    ctx.updateEntityState(entityName, { filters });

  const setFilter = (key, value) =>
    ctx.updateEntityState(entityName, prev => ({
      filters: { ...(prev.filters || {}), [key]: value },
    }));

  const resetFilters = () =>
    ctx.updateEntityState(entityName, { filters: {} });

  return {
    entityName,

    currentId: state.currentId,
    setCurrentId,

    viewMode: state.viewMode,
    setViewMode,

    fullscreen: state.fullscreen,
    setFullscreen,
    toggleFullscreen,

    tab: state.tab,
    setTab,

    filters: state.filters || {},
    setFilters,
    setFilter,
    resetFilters,
  };
};