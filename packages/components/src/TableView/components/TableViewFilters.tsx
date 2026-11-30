/**
 * TableViewFilters Component
 *
 * Renders filter controls based on configuration.
 * Normalizes filter types (search → text, select → checkbox) internally,
 * except for single-select filters which render as non-checkbox dropdowns.
 */

import React, { useMemo } from 'react';
import DataViewFilters from '@patternfly/react-data-view/dist/cjs/DataViewFilters';
import { DataViewTextFilter } from '@patternfly/react-data-view/dist/dynamic/DataViewTextFilter';
import { DataViewCheckboxFilter } from '@patternfly/react-data-view/dist/dynamic/DataViewCheckboxFilter';
import { TableViewSingleSelectFilter } from './TableViewSingleSelectFilter';
import type { FilterConfig, FilterState } from '../types';

export interface TableViewFiltersProps {
  /** Filter configuration */
  filterConfig: FilterConfig[];
  /** Current filter values */
  filters: FilterState;
  /** Callback when filters change */
  onFiltersChange?: (filters: FilterState) => void;
}

/**
 * Renders filter controls for TableView.
 * Normalizes 'search' → 'text' and 'select' → 'checkbox' internally.
 */
export const TableViewFilters: React.FC<TableViewFiltersProps> = ({ filterConfig, filters, onFiltersChange }) => {
  // Normalize filter config - reduce 4 types to 2 (text vs checkbox)
  // For 'search' type: derive label from placeholder so DataViewTextFilter gets a proper title/aria-label
  const normalizedFilterConfig = useMemo(
    () =>
      filterConfig.map((config) => {
        if (config.type === 'search') {
          return { ...config, type: 'text' as const, label: config.placeholder ?? 'Search' };
        }
        if (config.type === 'select' && !config.singleSelect) {
          return { ...config, type: 'checkbox' as const };
        }
        return config;
      }),
    [filterConfig],
  );

  const handleFilterChange = (_event: unknown, newFilters: Partial<FilterState>) => {
    const mergedFilters: FilterState = { ...filters };
    Object.entries(newFilters).forEach(([key, value]) => {
      if (value === undefined) {
        delete mergedFilters[key];
      } else {
        mergedFilters[key] = value;
      }
    });
    onFiltersChange?.(mergedFilters);
  };

  if (normalizedFilterConfig.length === 0) return null;

  return (
    <DataViewFilters onChange={handleFilterChange} values={filters}>
      {normalizedFilterConfig.map((config) => {
        if (config.type === 'text') {
          return <DataViewTextFilter key={config.id} filterId={config.id} title={config.label} placeholder={config.placeholder} />;
        }
        if (config.type === 'checkbox') {
          const mappedOptions = config.options.map((opt) => ({
            value: opt.id,
            label: opt.label,
          }));
          return (
            <DataViewCheckboxFilter
              key={config.id}
              filterId={config.id}
              title={config.label}
              placeholder={config.placeholder || `Filter by ${config.label.toLowerCase()}...`}
              options={mappedOptions}
            />
          );
        }
        if (config.type === 'select') {
          // Single-select: config.singleSelect is true (non-singleSelect already normalized to 'checkbox')
          const mappedOptions = config.options.map((opt) => ({
            value: opt.id,
            label: opt.label,
          }));
          return (
            <TableViewSingleSelectFilter
              key={config.id}
              filterId={config.id}
              title={config.label}
              placeholder={config.placeholder || `Filter by ${config.label.toLowerCase()}...`}
              options={mappedOptions}
            />
          );
        }
        return null;
      })}
    </DataViewFilters>
  );
};
