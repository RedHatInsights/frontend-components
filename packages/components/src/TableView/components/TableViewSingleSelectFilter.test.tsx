import React from 'react';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { act } from 'react';
import { TableViewSingleSelectFilter } from './TableViewSingleSelectFilter';

const defaultOptions = [
  { value: 'human', label: 'Human' },
  { value: 'service-account', label: 'Service account' },
];

const getToggle = () => {
  const buttons = screen.getAllByRole('button');
  return buttons.find((btn) => btn.textContent?.includes('Type') || btn.textContent?.includes('Filter by type'));
};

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

    const toggle = getToggle();
    expect(toggle).toBeTruthy();
    act(() => {
      userEvent.click(toggle!);
    });
    expect(screen.getByText('Human')).toBeInTheDocument();
    expect(screen.getByText('Service account')).toBeInTheDocument();
  });

  it('calls onChange with selected value when option is clicked', () => {
    const onChange = jest.fn();
    render(<TableViewSingleSelectFilter filterId="type" title="Type" options={defaultOptions} onChange={onChange} />);

    const toggle = getToggle();
    act(() => {
      userEvent.click(toggle!);
    });
    act(() => {
      userEvent.click(screen.getByText('Human'));
    });

    expect(onChange).toHaveBeenCalledWith(expect.anything(), 'human');
  });

  it('clears selection when clicking the already-selected option', () => {
    const onChange = jest.fn();
    const { container } = render(
      <TableViewSingleSelectFilter filterId="type" title="Type" options={defaultOptions} onChange={onChange} value="human" />,
    );

    const toggle = getToggle();
    act(() => {
      userEvent.click(toggle!);
    });
    // Find the menu item button by its data-ouia-component-id
    const menuItemLi = container.querySelector('[data-ouia-component-id="TableViewSingleSelectFilter-filter-item-human"]');
    expect(menuItemLi).toBeTruthy();
    // PF MenuItem renders a <button> inside the <li> — click that
    const menuItemBtn = menuItemLi!.querySelector('button') || menuItemLi!;
    act(() => {
      userEvent.click(menuItemBtn);
    });

    expect(onChange).toHaveBeenCalledWith(undefined, undefined);
  });

  it('does not render checkbox indicators in menu items', () => {
    const { container } = render(<TableViewSingleSelectFilter filterId="type" title="Type" options={defaultOptions} value="human" />);

    const toggle = getToggle();
    act(() => {
      userEvent.click(toggle!);
    });
    const checkboxes = container.querySelectorAll('input[type="checkbox"]');
    expect(checkboxes.length).toBe(0);
  });

  it('renders no chips when no value selected', () => {
    const { container } = render(<TableViewSingleSelectFilter filterId="type" title="Type" options={defaultOptions} />);

    const chips = container.querySelectorAll('.pf-v6-c-label, .pf-v6-c-chip');
    expect(chips.length).toBe(0);
  });

  it('renders with all provided options in menu', () => {
    render(<TableViewSingleSelectFilter filterId="type" title="Type" options={defaultOptions} />);

    const toggle = getToggle();
    act(() => {
      userEvent.click(toggle!);
    });

    expect(screen.getByText('Human')).toBeInTheDocument();
    expect(screen.getByText('Service account')).toBeInTheDocument();
  });
});
