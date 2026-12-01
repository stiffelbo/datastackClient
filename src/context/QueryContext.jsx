import React, { createContext, useContext, useRef, useState, useEffect } from 'react';

const QueryContext = createContext(null);
const EMPTY_QUERY = Object.freeze({});

// =========================================================
// PROVIDER
// =========================================================

export const QueryProvider = ({ children }) => {
    const queries = useRef({});

    const setQuery = (entityName, query = {}) => {
        queries.current[entityName] = { ...query };
    };

    const getQuery = entityName => {
        return queries.current[entityName] ?? EMPTY_QUERY;
    };

    const clearQuery = (entityName, expectedQuery = null) => {
        if (expectedQuery && queries.current[entityName] !== expectedQuery) return;

        delete queries.current[entityName];
    };

    const clearAllQueries = () => {
        queries.current = {};
    };

    const value = {
        setQuery,
        getQuery,
        clearQuery,
        clearAllQueries,
    };

    return (
        <QueryContext value={value}>
            {children}
        </QueryContext>
    );
};

// =========================================================
// CONTEXT HOOK
// =========================================================

export const useQueryContext = () => {
    const context = useContext(QueryContext);

    if (!context) {
        throw new Error('useQueryContext must be used within QueryProvider');
    }

    return context;
};

// =========================================================
// ENTITY QUERY HOOK
// =========================================================

export const useEntityQuery = entityName => {
    const { getQuery, clearQuery } = useQueryContext();

    const [query] = useState(() => getQuery(entityName));

    useEffect(() => {
        return () => {
            clearQuery(entityName, query);
        };
    }, []);

    return query;
};