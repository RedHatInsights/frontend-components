/**
 * TableViewSingleSelectFilter Component
 *
 * A single-select (non-checkbox) dropdown filter for use inside DataViewFilters.
 * Follows the same pattern as DataViewCheckboxFilter but renders without checkboxes
 * and manages a single string value instead of an array.
 */

import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Badge } from '@patternfly/react-core/dist/dynamic/components/Badge';
import { Menu, MenuContent, MenuItem, MenuList } from '@patternfly/react-core/dist/dynamic/components/Menu';
import { MenuToggle } from '@patternfly/react-core/dist/dynamic/components/MenuToggle';
import { Popper } from '@patternfly/react-core/dist/dynamic/helpers/Popper/Popper';
import { ToolbarFilter } from '@patternfly/react-core/dist/dynamic/components/Toolbar';
import { FilterIcon } from '@patternfly/react-icons/dist/dynamic/icons/filter-icon';

export interface SingleSelectFilterOption {
  value: string;
  label: string;
}

export interface TableViewSingleSelectFilterProps {
  /** Unique filter identifier */
  filterId: string;
  /** Display title for the filter */
  title: string;
  /** Optional placeholder text for the toggle */
  placeholder?: string;
  /** Available options */
  options: SingleSelectFilterOption[];
  /** Whether to show the filter icon in the toggle (default: true when no placeholder) */
  showIcon?: boolean;
  /** OUIA ID for testing */
  ouiaId?: string;
  // --- Props injected by DataViewFilters via cloneElement ---
  /** Whether this filter is the currently active/visible one */
  showToolbarItem?: boolean;
  /** Change handler injected by DataViewFilters */
  onChange?: (event: React.MouseEvent<Element, MouseEvent> | undefined, value: string | undefined) => void;
  /** Current selected value injected by DataViewFilters */
  value?: string;
}

/**
 * Single-select dropdown filter for TableView.
 *
 * Designed to work inside DataViewFilters, which injects
 * `showToolbarItem`, `onChange`, and `value` via cloneElement.
 */
export const TableViewSingleSelectFilter: React.FC<TableViewSingleSelectFilterProps> = ({
  filterId,
  title,
  placeholder,
  options = [],
  showIcon = !placeholder,
  ouiaId = 'TableViewSingleSelectFilter',
  showToolbarItem,
  onChange,
  value,
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const toggleRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  const normalizedOptions = useMemo(
    () => options.map((option) => (typeof option === 'string' ? { label: option, value: option } : option)),
    [options],
  );

  const handleToggleClick = (event: React.MouseEvent<Element, MouseEvent>) => {
    event.stopPropagation();
    setTimeout(() => {
      const firstElement = menuRef.current?.querySelector('li > button:not(:disabled)') as HTMLElement | null;
      firstElement?.focus();
    }, 0);
    setIsOpen((prev) => !prev);
  };

  const handleSelect = (event: React.MouseEvent<Element, MouseEvent> | undefined, itemId: string | number | undefined) => {
    const selectedValue = String(itemId);
    if (selectedValue === value) {
      // Clicking the same item clears the selection
      onChange?.(undefined, undefined);
    } else {
      onChange?.(event, selectedValue);
    }
    setIsOpen(false);
    toggleRef.current?.focus();
  };

  const handleClickOutside = (event: MouseEvent) =>
    isOpen &&
    menuRef.current &&
    toggleRef.current &&
    !menuRef.current.contains(event.target as Node) &&
    !toggleRef.current.contains(event.target as Node) &&
    setIsOpen(false);

  useEffect(() => {
    window.addEventListener('click', handleClickOutside);
    return () => {
      window.removeEventListener('click', handleClickOutside);
    };
  }, [isOpen]); // eslint-disable-line

  const handleKeyDown = (event: React.KeyboardEvent) => {
    if (isOpen && event.key === 'Escape') {
      event.stopPropagation();
      setIsOpen(false);
      toggleRef.current?.focus();
    }
  };

  const selectedOption = normalizedOptions.find((opt) => opt.value === value);
  const chipLabels = selectedOption ? [{ key: selectedOption.value, node: selectedOption.label }] : [];

  return (
    <ToolbarFilter
      data-ouia-component-id={ouiaId}
      labels={chipLabels}
      deleteLabel={() => onChange?.(undefined, undefined)}
      categoryName={title}
      showToolbarItem={showToolbarItem}
    >
      <div ref={containerRef} onKeyDown={handleKeyDown}>
        <Popper
          trigger={
            <MenuToggle
              ouiaId={`${ouiaId}-toggle`}
              ref={toggleRef}
              onClick={handleToggleClick}
              isExpanded={isOpen}
              aria-haspopup="listbox"
              icon={showIcon ? <FilterIcon /> : undefined}
              badge={
                value && selectedOption ? (
                  <Badge data-ouia-component-id={`${ouiaId}-badge`} isRead>
                    {selectedOption.label}
                  </Badge>
                ) : undefined
              }
              style={{ width: '200px' }}
            >
              {placeholder ?? title}
            </MenuToggle>
          }
          triggerRef={toggleRef}
          popper={
            <Menu ref={menuRef} ouiaId={`${ouiaId}-menu`} onSelect={handleSelect} selected={value} role="listbox">
              <MenuContent>
                <MenuList aria-label={`${title ?? filterId} filter options`}>
                  {normalizedOptions.map((option) => (
                    <MenuItem
                      data-ouia-component-id={`${ouiaId}-filter-item-${option.value}`}
                      key={option.value}
                      itemId={option.value}
                      isSelected={option.value === value}
                    >
                      {option.label}
                    </MenuItem>
                  ))}
                </MenuList>
              </MenuContent>
            </Menu>
          }
          popperRef={menuRef}
          appendTo={containerRef.current || undefined}
          aria-label={`${title ?? filterId} filter`}
          isVisible={isOpen}
        />
      </div>
    </ToolbarFilter>
  );
};
