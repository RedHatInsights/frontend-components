import React from 'react';
import { fireEvent, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { act } from 'react';
import { TableViewSingleSelectFilter } from './TableViewSingleSelectFilter';

const defaultOptions = [
  { value: 'human', label: 'Human' },
  { value: 'service-account', label: 'Service account' },
];

describe('TableViewSingleSelectFilter', () => {
  it('renders with title as toggle text when no placeholder', () => {
    render(<TableViewSingleSelectFilter filterId="type" title="Type" options={defaultOptions} />);
    expect(screen.getByText('Type')).toBeInTheDocument();
  });

  it('renders with placeholder when provided', () => {
    render(<TableViewSingleSelectFilter filterId="type" title="Type" placeholder="Filter by type..." options={defaultOptions} />);
    expect(screen.getByText('Filter by type...')).toBeInTheDocument();
  });

  it('opens dropdown menu on toggle click', () => {
    render(<TableViewSingleSelectFilter filterId="type" title="Type" options={defaultOptions} />);

    const toggle = screen.getByRole('button', { name: /Type/i });
    act(() => {
      userEvent.click(toggle);
    });
    expect(screen.getByText('Human')).toBeInTheDocument();
    expect(screen.getByText('Service account')).toBeInTheDocument();
  });

  it('calls onChange with selected value when option is clicked', () => {
    const onChange = jest.fn();
    render(<TableViewSingleSelectFilter filterId="type" title="Type" options={defaultOptions} onChange={onChange} />);

    const toggle = screen.getByRole('button', { name: /Type/i });
    act(() => {
      userEvent.click(toggle);
    });
    act(() => {
      userEvent.click(screen.getByText('Human'));
    });

    expect(onChange).toHaveBeenCalledWith(expect.anything(), 'human');
  });

  it('clears selection when clicking the already-selected option', () => {
    const onChange = jest.fn();
    render(
      <TableViewSingleSelectFilter filterId="type" title="Type" options={defaultOptions} onChange={onChange} value="human" />,
    );

    const toggle = screen.getByRole('button', { name: /Type/i });
    act(() => {
      userEvent.click(toggle);
    });
    // When value is set, "Human" appears in both the badge and the menu.
    // Target the menu item text specifically via the listbox.
    const listbox = screen.getByRole('listbox');
    const humanMenuItem = within(listbox).getByText('Human');
    act(() => {
      userEvent.click(humanMenuItem);
    });

    expect(onChange).toHaveBeenCalledWith(undefined, undefined);
  });

  it('does not render checkbox indicators in menu items', () => {
    render(<TableViewSingleSelectFilter filterId="type" title="Type" options={defaultOptions} value="human" />);

    const toggle = screen.getByRole('button', { name: /Type/i });
    act(() => {
      userEvent.click(toggle);
    });
    const checkboxes = screen.queryAllByRole('checkbox');
    expect(checkboxes).toHaveLength(0);
  });

  it('renders no chips when no value selected', () => {
    const { container } = render(<TableViewSingleSelectFilter filterId="type" title="Type" options={defaultOptions} />);

    const chips = container.querySelectorAll('.pf-v6-c-label, .pf-v6-c-chip');
    expect(chips.length).toBe(0);
  });

  it('renders with all provided options in menu', () => {
    render(<TableViewSingleSelectFilter filterId="type" title="Type" options={defaultOptions} />);

    const toggle = screen.getByRole('button', { name: /Type/i });
    act(() => {
      userEvent.click(toggle);
    });

    expect(screen.getByText('Human')).toBeInTheDocument();
    expect(screen.getByText('Service account')).toBeInTheDocument();
  });

  it('closes dropdown on Escape key and returns focus to toggle', () => {
    render(<TableViewSingleSelectFilter filterId="type" title="Type" options={defaultOptions} />);

    const toggle = screen.getByRole('button', { name: /Type/i });
    act(() => {
      userEvent.click(toggle);
    });
    expect(screen.getByText('Human')).toBeInTheDocument();

    // Dispatch Escape on the toggle (which is inside the container with onKeyDown)
    act(() => {
      fireEvent.keyDown(toggle, { key: 'Escape', code: 'Escape' });
    });

    // After Escape, menu should close and focus should be on the toggle
    expect(screen.queryByRole('listbox')).not.toBeInTheDocument();
    expect(document.activeElement).toBe(toggle);
  });

  it('restores focus to toggle after selecting an option', () => {
    const onChange = jest.fn();
    render(<TableViewSingleSelectFilter filterId="type" title="Type" options={defaultOptions} onChange={onChange} />);

    const toggle = screen.getByRole('button', { name: /Type/i });
    act(() => {
      userEvent.click(toggle);
    });
    act(() => {
      userEvent.click(screen.getByText('Human'));
    });

    expect(document.activeElement).toBe(toggle);
  });

  it('uses listbox role for accessible single-select semantics', () => {
    render(<TableViewSingleSelectFilter filterId="type" title="Type" options={defaultOptions} />);

    const toggle = screen.getByRole('button', { name: /Type/i });
    act(() => {
      userEvent.click(toggle);
    });

    expect(screen.getByRole('listbox')).toBeInTheDocument();
  });
});
