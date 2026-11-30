import { useIntlWithFallback } from '@redhat-cloud-services/frontend-components-translations/localization';
import React, { useState } from 'react';
import { Badge } from '@patternfly/react-core/dist/dynamic/components/Badge';
import { MenuToggle } from '@patternfly/react-core/dist/dynamic/components/MenuToggle';
import { Select } from '@patternfly/react-core/dist/dynamic/components/Select';
import { SelectList } from '@patternfly/react-core/dist/dynamic/components/Select';
import { SelectOption } from '@patternfly/react-core/dist/dynamic/components/Select';
import { SelectProps } from '@patternfly/react-core/dist/dynamic/components/Select';

import { FilterItem, FilterValue, isFilterValue } from './TextFilter';
import messages from '../messages';

export type CheckboxFilterValue = undefined | string | number | boolean | FilterValue;

export interface CheckboxFilterProps {
  /** Optional onChange event callback. */
  onChange: (
    e: React.MouseEvent | React.ChangeEvent | React.FormEvent<HTMLInputElement> | undefined,
    newSelection: CheckboxFilterValue[],
    selection?: CheckboxFilterValue,
  ) => void;
  /** Optional list of selected values. */
  value?: CheckboxFilterValue[];
  /** Optional select value placeholder. */
  placeholder?: string;
  /** Optional automation ID for the select menu. */
  ouiaId?: string;
  /** Optional list of available options. */
  items?: FilterItem[];
  /** Optional disabled flag. */
  isDisabled?: boolean;
  /** Optional className. */
  className?: string;
}

/**
 * Component that works as a checkbox filter for ConditionalFilter component.
 *
 * It was not designed to be used as a standalone component, but rather within conditionalFilter.
 */
const CheckboxFilter = ({ items = [], value = [], onChange, isDisabled = false, ...props }: CheckboxFilterProps) => {
  const intl = useIntlWithFallback();

  const { placeholder, ouiaId = placeholder, className } = props;
  const [isExpanded, setExpanded] = useState(false);

  const onSelect = (event: React.MouseEvent<Element, MouseEvent> | React.ChangeEvent<Element> | undefined, selection: CheckboxFilterValue) => {
    const shouldRemove = value.includes(selection);
    const newSelection = shouldRemove
      ? value.filter((v) => {
          if (isFilterValue(selection)) {
            return v !== selection.value;
          }
          return v !== selection;
        })
      : [...value, selection];
    onChange?.(event, newSelection, selection);
  };

  const toggle: SelectProps['toggle'] = (toggleRef) => (
    <MenuToggle
      aria-label={intl.formatMessage(messages.checkboxFilterOptionsMenu)}
      isDisabled={isDisabled}
      onClick={() => setExpanded((prev) => !prev)}
      ref={toggleRef}
      isExpanded={isExpanded}
      isFullWidth
    >
      {placeholder}
      {value.length > 0 && (
        <Badge className="pf-v6-u-ml-sm" isRead>
          {value.length}
        </Badge>
      )}
    </MenuToggle>
  );

  return (
    <Select
      role="menu"
      toggle={toggle}
      className={className}
      onOpenChange={(isExpanded) => setExpanded(isExpanded)}
      onSelect={(event, value) => onSelect(event, value)}
      isOpen={isExpanded}
      ouiaId={ouiaId}
      popperProps={{ appendTo: 'inline' }}
    >
      <SelectList aria-label={intl.formatMessage(messages.checkboxFilterOptionsMenu)}>
        {items.map(({ value: optionValue, onClick, label, id, onChange: _onChange, isChecked: _isChecked, ...item }, key) => (
          <SelectOption
            hasCheckbox
            isSelected={value.includes(optionValue)}
            {...item}
            key={id || key}
            value={String(optionValue || id || key)}
            onClick={(e) => {
              onClick?.(e, { value: optionValue, label, id, ...item }, key);
            }}
          >
            {label}
          </SelectOption>
        ))}
      </SelectList>
    </Select>
  );
};

export default CheckboxFilter;
