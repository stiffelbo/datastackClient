import React, { useState } from 'react';
import { Box, Stack, Typography, IconButton, Tooltip, Popover, TextField, MenuItem, Divider, ButtonBase, Alert } from '@mui/material';
import SearchIcon from '@mui/icons-material/Search';
import FilterListIcon from '@mui/icons-material/FilterList';
import ChecklistIcon from '@mui/icons-material/Checklist';
import UnfoldMoreIcon from '@mui/icons-material/UnfoldMore';
import UnfoldLessIcon from '@mui/icons-material/UnfoldLess';
import RestartAltIcon from '@mui/icons-material/RestartAlt';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import ChevronRightIcon from '@mui/icons-material/ChevronRight';
import { colorFromString } from '../../utils/colorHash.js';
import { renderCell } from './renderCell.jsx';

const layoutStyles = layout => {
    if (layout === 'columns') return { display: 'flex', flexDirection: 'row', alignItems: 'flex-start', '& > *': { flex: 1, minWidth: 0 } };
    if (layout === 'wrap') return { display: 'flex', flexWrap: 'wrap', alignItems: 'stretch' };
    return { display: 'flex', flexDirection: 'column' };
};

const SidebarButton = ({ label, active = false, onClick, children }) => {
    return <Tooltip title={label} placement="right"><IconButton size="small" aria-label={label} color={active ? 'primary' : 'default'} onClick={onClick} sx={{ bgcolor: active ? 'action.selected' : 'transparent' }}>{children}</IconButton></Tooltip>;
};

const Configurator = ({ configurator, renderers = {}, sx }) => {
    const { template, config, actions, filters, filterActions, filterOptions, conflicts, unresolved, selectedIds, items, visibleItems } = configurator;
    const [expandedDefault, setExpandedDefault] = useState(true);
    const [expanded, setExpanded] = useState({});
    const [popover, setPopover] = useState(null);
    const selected = new Set(selectedIds);
    const setAll = value => { setExpandedDefault(value); setExpanded({}); };
    const labels = { group: 'Kategoria', subgroup: 'Grupa', metaGroup: 'Podgrupa' };
    const hasGroupFilter = Object.keys(labels).some(level => filters[level] !== null);
    const count = node => {
        if (node.type === 'item') return { total: 1, selected: selected.has(node.item.id) ? 1 : 0 };
        return node.children.reduce((sum, child) => { const value = count(child); return { total: sum.total + value.total, selected: sum.selected + value.selected }; }, { total: 0, selected: 0 });
    };

    const renderNode = (node, path = []) => {
        const nextPath = [...path, node.key];
        const key = JSON.stringify(nextPath);

        if (node.type === 'item') {
            const item = node.item;

            return (
                <React.Fragment key={key}>
                    {renderCell(node.renderer, {
                        item,
                        selected: selected.has(item.id),
                        disabled: Boolean(item.disabled),
                        onToggle: () => actions.toggle(item.id),
                        config: config.item ?? {},
                    }, renderers)}
                </React.Fragment>
            );
        }

        const settings = config[node.type] ?? {};
        const open = expanded[key] ?? expandedDefault;
        const stats = count(node);
        const color = node.label || node.key;

        const bodyStyles = {
            ...layoutStyles(node.layout),
            p: settings.padding ?? 0.5,
            gap: settings.gap ?? 0.5,
        };

        if (!node.label || stats.total === 1) {
            return (
                <Box key={key} sx={bodyStyles}>
                    {node.children.map(child => renderNode(child, nextPath))}
                </Box>
            );
        }

        return (
            <Box
                key={key}
                sx={{
                    minWidth: 0,
                    border: '1px solid',
                    borderColor: colorFromString(color, { opacity: 0.28 }),
                    borderRadius: 1,
                    overflow: 'hidden',
                }}
            >
                <ButtonBase
                    aria-expanded={open}
                    onClick={() => setExpanded(previous => {
                        return { ...previous, [key]: !open };
                    })}
                    sx={{
                        display: 'flex',
                        width: '100%',
                        justifyContent: 'flex-start',
                        gap: 0.5,
                        p: settings.headerPadding ?? 0.5,
                        bgcolor: colorFromString(color, { opacity: 0.07 }),
                        textAlign: 'left',
                    }}
                >
                    {open
                        ? <ExpandMoreIcon sx={{ fontSize: 16 }} />
                        : <ChevronRightIcon sx={{ fontSize: 16 }} />
                    }

                    <Typography sx={{
                        flex: 1,
                        fontSize: settings.fontSize ?? (node.type === 'group' ? 13 : 12),
                        fontWeight: 600,
                        overflowWrap: 'anywhere',
                    }}>
                        {node.label}
                    </Typography>

                    <Typography color="text.secondary" sx={{ fontSize: 10 }}>
                        {stats.selected}/{stats.total}
                    </Typography>
                </ButtonBase>

                {open && (
                    <Box sx={bodyStyles}>
                        {node.children.map(child => renderNode(child, nextPath))}
                    </Box>
                )}
            </Box>
        );
    };

    return (
        <Box sx={[{ display: 'flex', height: '100%', minHeight: 0, minWidth: 0, border: '1px solid', borderColor: 'divider', borderRadius: 1, overflow: 'hidden' }, ...(Array.isArray(sx) ? sx : sx ? [sx] : [])]}>
            <Stack spacing={0.5} alignItems="center" sx={{ width: 40, flexShrink: 0, py: 0.75, borderRight: '1px solid', borderColor: 'divider', bgcolor: 'action.hover' }}>
                {config.filters !== false && <>
                    <SidebarButton label="Szukaj" active={Boolean(filters.search)} onClick={event => setPopover({ type: 'search', anchor: event.currentTarget })}><SearchIcon fontSize="small" /></SidebarButton>
                    <SidebarButton label="Filtry hierarchii" active={hasGroupFilter} onClick={event => setPopover({ type: 'groups', anchor: event.currentTarget })}><FilterListIcon fontSize="small" /></SidebarButton>
                    <SidebarButton label="Tylko zaznaczone" active={filters.selectedOnly} onClick={() => filterActions.setFilter('selectedOnly', !filters.selectedOnly)}><ChecklistIcon fontSize="small" /></SidebarButton>
                    <SidebarButton label="Wyczyść filtry" onClick={filterActions.reset}><RestartAltIcon fontSize="small" /></SidebarButton>
                    <Divider flexItem />
                </>}
                <SidebarButton label="Rozwiń wszystkie" onClick={() => setAll(true)}><UnfoldMoreIcon fontSize="small" /></SidebarButton>
                <SidebarButton label="Zwiń wszystkie" onClick={() => setAll(false)}><UnfoldLessIcon fontSize="small" /></SidebarButton>
            </Stack>
            <Box sx={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column' }}>
                <Typography variant="caption" color="text.secondary" sx={{ px: 1, py: 0.5, borderBottom: '1px solid', borderColor: 'divider' }}>Widoczne: {visibleItems.length}/{items.length} · Zaznaczone: {selectedIds.length}{filters.search ? ` · ${filters.search}` : ''}</Typography>
                <Box sx={{ flex: 1, minHeight: 0, overflow: 'auto', p: 1 }}>
                    {unresolved.length > 0 && <Alert severity="warning" sx={{ mb: 1 }}>Nierozpoznane kody: {unresolved.join(', ')}</Alert>}
                    {conflicts?.length > 0 && <Alert severity="warning" sx={{ mb: 1 }}>Konflikty selekcji: {conflicts.map(conflict => `${conflict.exclusiveGroup}: ${conflict.codes.join(', ')}`).join('; ')}</Alert>}
                    {!template.length && <Typography variant="body2" color="text.secondary">Brak pozycji do wyświetlenia.</Typography>}
                    <Box sx={{ ...layoutStyles(config.group?.layout ?? 'rows'), gap: config.group?.gap ?? 0.5 }}>
                        {template.map(node => renderNode(node))}
                    </Box>
                </Box>
            </Box>
            <Popover open={Boolean(popover)} anchorEl={popover?.anchor} onClose={() => setPopover(null)} anchorOrigin={{ vertical: 'top', horizontal: 'right' }} transformOrigin={{ vertical: 'top', horizontal: 'left' }}>
                <Stack spacing={1} sx={{ p: 1.5, width: 260 }}>
                    {popover?.type === 'search' && <TextField autoFocus size="small" label="Szukaj" value={filters.search} onChange={event => filterActions.setFilter('search', event.target.value)} />}
                    {popover?.type === 'groups' && Object.keys(labels).map(level => <TextField key={level} select size="small" label={labels[level]} value={JSON.stringify(filters[level])} onChange={event => filterActions.setFilter(level, JSON.parse(event.target.value))}><MenuItem value="null">Wszystkie</MenuItem>{filterOptions[level].map(option => <MenuItem key={option.value} value={JSON.stringify(option.value)}>{option.label}</MenuItem>)}</TextField>)}
                </Stack>
            </Popover>
        </Box>
    );
};

export default Configurator;
