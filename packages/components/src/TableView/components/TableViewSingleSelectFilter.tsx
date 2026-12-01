/**
 * TableViewSingleSelectFilter Component
 *
 * A single-select (non-checkbox) dropdown filter for use inside DataViewFilters.
 * Uses PatternFly Select for native keyboard handling (Tab/Escape close the popup).
 * Internal adapter — not exported from the package; use `singleSelect: true` on
 * a `select` FilterConfig to opt in.
 */

import React, { useState } from 'react';
import { Badge } from '@patternfly/react-core/dist/dynamic/components/Badge';
import { MenuToggle } from '@patternfly/react-core/dist/dynamic/components/MenuToggle';
import { Select, SelectList, SelectOption } from '@patternfly/react-core/dist/dynamic/components/Select';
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
  /**
   * Current selected value injected by DataViewFilters.
   *
   * When selected: a single option ID string.
   * When cleared: the key is absent from FilterState (undefined here).
   * Legacy `select` without `singleSelect` still emits `string[]`.
   */
  value?: string;
}

/**
 * Single-select dropdown filter for TableView.
 *
 * Designed to work inside DataViewFilters, which injects
 * `showToolbarItem`, `onChange`, and `value` via cloneElement.
 */
export const TableViewSingleSelectFilter = ({
  filterId,
  title,
  placeholder,
  options = [],
  showIcon = !placeholder,
  ouiaId = 'TableViewSingleSelectFilter',
  showToolbarItem,
  onChange,
  value,
}: TableViewSingleSelectFilterProps) => {
  const [isOpen, setIsOpen] = useState(false);

  const normalizedOptions = options.map((option) =>
    typeof option === 'string' ? { label: option, value: option } : option,
  );

  const handleSelect = (
    _event: React.MouseEvent<Element, MouseEvent> | undefined,
    itemId: string | number | undefined,
  ) => {
    const selectedValue = String(itemId);
    if (selectedValue === value) {
      // Clicking the same item clears the selection
      onChange?.(undefined, undefined);
    } else {
      onChange?.(_event, selectedValue);
    }
    setIsOpen(false);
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
      <Select
        ouiaId={`${ouiaId}-menu`}
        isOpen={isOpen}
        onOpenChange={(open) => setIsOpen(open)}
        onSelect={handleSelect}
        selected={value}
        toggle={(toggleRef) => (
          <MenuToggle
            ouiaId={`${ouiaId}-toggle`}
            ref={toggleRef}
            onClick={() => setIsOpen((prev) => !prev)}
            isExpanded={isOpen}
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
        )}
      >
        <SelectList aria-label={`${title ?? filterId} filter options`}>
          {normalizedOptions.map((option) => (
            <SelectOption
              data-ouia-component-id={`${ouiaId}-filter-item-${option.value}`}
              key={option.value}
              value={option.value}
              isSelected={option.value === value}
            >
              {option.label}
            </SelectOption>
          ))}
        </SelectList>
      </Select>
    </ToolbarFilter>
  );
};
