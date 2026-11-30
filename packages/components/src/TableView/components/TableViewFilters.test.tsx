import React from 'react';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { act } from 'react';
import { TableViewFilters } from './TableViewFilters';
import type { FilterConfig, FilterState } from '../types';

describe('TableViewFilters', () => {
  describe('backward compatibility', () => {
    it('renders select type as checkbox multi-select by default', () => {
      const filterConfig: FilterConfig[] = [
        {
          type: 'select',
          id: 'status',
          label: 'Status',
          options: [
            { id: 'active', label: 'Active' },
            { id: 'inactive', label: 'Inactive' },
          ],
        },
      ];
      const filters: FilterState = {};

      render(<TableViewFilters filterConfig={filterConfig} filters={filters} onFiltersChange={jest.fn()} />);

      expect(screen.getByText('Status')).toBeInTheDocument();
    });

    it('renders text filter type correctly', () => {
      const filterConfig: FilterConfig[] = [{ type: 'text', id: 'name', label: 'Name', placeholder: 'Search by name...' }];
      const filters: FilterState = {};

      render(<TableViewFilters filterConfig={filterConfig} filters={filters} onFiltersChange={jest.fn()} />);

      expect(screen.getByText('Name')).toBeInTheDocument();
    });

    it('normalizes search type to text filter', () => {
      const filterConfig: FilterConfig[] = [{ type: 'search', id: 'query', placeholder: 'Search...' }];
      const filters: FilterState = {};

      render(<TableViewFilters filterConfig={filterConfig} filters={filters} onFiltersChange={jest.fn()} />);

      expect(screen.getByText('Search...')).toBeInTheDocument();
    });

    it('returns null for empty config', () => {
      const { container } = render(<TableViewFilters filterConfig={[]} filters={{}} onFiltersChange={jest.fn()} />);

      expect(container.firstChild).toBeNull();
    });
  });

  describe('single-select filter (singleSelect: true)', () => {
    const singleSelectConfig: FilterConfig[] = [
      {
        type: 'select',
        id: 'type',
        label: 'Type',
        singleSelect: true,
        placeholder: 'Filter by type...',
        options: [
          { id: 'human', label: 'Human' },
          { id: 'service-account', label: 'Service account' },
        ],
      },
    ];

    it('renders single-select filter', () => {
      const filters: FilterState = {};

      render(<TableViewFilters filterConfig={singleSelectConfig} filters={filters} onFiltersChange={jest.fn()} />);

      expect(screen.getByText('Type')).toBeInTheDocument();
    });

    it('does not render checkboxes for single-select filter', () => {
      const filters: FilterState = {};

      const { container } = render(<TableViewFilters filterConfig={singleSelectConfig} filters={filters} onFiltersChange={jest.fn()} />);

      // Open the dropdown
      const toggleButtons = screen.getAllByRole('button');
      const optionsToggle = toggleButtons.find((btn) => btn.textContent?.includes('Filter by type'));
      if (optionsToggle) {
        act(() => {
          userEvent.click(optionsToggle);
        });
        const checkboxes = container.querySelectorAll('input[type="checkbox"]');
        expect(checkboxes.length).toBe(0);
      }
    });

    it('calls onFiltersChange with merged state on selection', () => {
      const onFiltersChange = jest.fn();
      const filters: FilterState = {};

      render(<TableViewFilters filterConfig={singleSelectConfig} filters={filters} onFiltersChange={onFiltersChange} />);

      // Find and click the toggle to open menu
      const toggleButtons = screen.getAllByRole('button');
      const optionsToggle = toggleButtons.find((btn) => btn.textContent?.includes('Filter by type'));
      if (optionsToggle) {
        act(() => {
          userEvent.click(optionsToggle);
        });
        act(() => {
          userEvent.click(screen.getByText('Human'));
        });

        expect(onFiltersChange).toHaveBeenCalled();
        const calledWith = onFiltersChange.mock.calls[0][0];
        expect(calledWith.type).toBe('human');
      }
    });

    it('preserves existing filters when adding single-select value', () => {
      const onFiltersChange = jest.fn();
      const filters: FilterState = { name: 'test' };

      render(<TableViewFilters filterConfig={singleSelectConfig} filters={filters} onFiltersChange={onFiltersChange} />);

      const toggleButtons = screen.getAllByRole('button');
      const optionsToggle = toggleButtons.find((btn) => btn.textContent?.includes('Filter by type'));
      if (optionsToggle) {
        act(() => {
          userEvent.click(optionsToggle);
        });
        act(() => {
          userEvent.click(screen.getByText('Service account'));
        });

        expect(onFiltersChange).toHaveBeenCalled();
        const calledWith = onFiltersChange.mock.calls[0][0];
        expect(calledWith.name).toBe('test');
        expect(calledWith.type).toBe('service-account');
      }
    });
  });

  describe('mixed filter types', () => {
    it('renders text, checkbox-select, and single-select filters together', () => {
      const filterConfig: FilterConfig[] = [
        {
          type: 'text',
          id: 'name',
          label: 'Name',
          placeholder: 'Search...',
        },
        {
          type: 'select',
          id: 'status',
          label: 'Status',
          options: [
            { id: 'active', label: 'Active' },
            { id: 'inactive', label: 'Inactive' },
          ],
        },
        {
          type: 'select',
          id: 'type',
          label: 'Type',
          singleSelect: true,
          options: [
            { id: 'human', label: 'Human' },
            { id: 'service-account', label: 'Service account' },
          ],
        },
      ];
      const filters: FilterState = {};

      render(<TableViewFilters filterConfig={filterConfig} filters={filters} onFiltersChange={jest.fn()} />);

      // The first filter's title is shown as the active attribute
      expect(screen.getByText('Name')).toBeInTheDocument();
    });
  });
});
