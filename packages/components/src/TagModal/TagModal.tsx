import { FormattedMessage, useIntlWithFallback } from '@redhat-cloud-services/frontend-components-translations/localization';
import React, { Component } from 'react';
import './tagModal.scss';
import { Button } from '@patternfly/react-core/dist/dynamic/components/Button';
import { Modal, ModalBody, ModalFooter, ModalHeader } from '@patternfly/react-core/dist/dynamic/components/Modal';
import { Tab } from '@patternfly/react-core/dist/dynamic/components/Tabs';
import { TabTitleText } from '@patternfly/react-core/dist/dynamic/components/Tabs';
import { Tabs } from '@patternfly/react-core/dist/dynamic/components/Tabs';
import classNames from 'classnames';
import TableWithFilter, { TableWithFilterPagination, TableWithFilterProps } from './TableWithFilter';
import { ICell, IRow } from '@patternfly/react-table';
import { ConditionalFilterItem } from '../ConditionalFilter';
import { BulkSelectProps } from '../BulkSelect';
import messages from '../messages';

export type OnSelectRow = (selected?: IRow[]) => void;
export type OnUpdateData = (pagination: TableWithFilterPagination) => number | undefined;

export interface TagModalProps extends Omit<
  TableWithFilterProps,
  'onSelect' | 'columns' | 'pagination' | 'loaded' | 'filters' | 'onUpdateData' | 'bulkSelect'
> {
  systemName?: string;
  className?: string;
  toggleModal: (e?: React.MouseEventHandler<HTMLButtonElement> | React.MouseEvent<HTMLButtonElement, MouseEvent>, open?: boolean) => void;
  isOpen: boolean;
  tabNames?: string[];
  /** Complete tab titles rendered as-is (no prefix). Use for localized labels. Takes precedence over tabNames. */
  tabTitles?: React.ReactNode[];
  onApply?: (...args: unknown[]) => void;
  rows: IRow[] | IRow[][];
  columns?: (string | ICell)[] | (string | ICell)[][];
  pagination: TableWithFilterPagination | TableWithFilterPagination[];
  loaded: boolean | boolean[];
  filters?: ConditionalFilterItem[][] | ConditionalFilterItem[];
  selected?: IRow[] | IRow[][];
  onSelect?: OnSelectRow | OnSelectRow[];
  onUpdateData?: OnUpdateData | OnUpdateData[];
  bulkSelect?: BulkSelectProps | BulkSelectProps[];
}

const calculateChecked = (rows: IRow[] = [], selected: IRow[]) =>
  rows.every(({ id }) => selected && selected.find(({ id: selectedId }) => selectedId === id))
    ? rows.length > 0
    : rows.some(({ id }) => selected && selected.find(({ id: selectedId }) => selectedId === id)) && null;

const unique = (arr: IRow[]) => arr.filter(({ id }, index, arr) => arr.findIndex(({ id: currId }) => currId === id) === index);

const WithLibraryIntl = ({ children }: { children: (intl: ReturnType<typeof useIntlWithFallback>) => React.ReactNode }) => (
  <>{children(useIntlWithFallback())}</>
);

class TagModal extends Component<
  TagModalProps,
  {
    selectedTab: number;
    activeTabKey?: string | number | undefined;
  }
> {
  state = {
    selectedTab: 0,
    // @ts-ignore
    activeTabKey: undefined,
  };

  handleTabClick = (_event: React.MouseEvent<HTMLElement, MouseEvent>, tabIndex: string | number) => {
    this.setState({ activeTabKey: tabIndex });
  };

  renderTable = (
    rows: IRow[],
    columns: (string | ICell)[],
    pagination: TableWithFilterPagination,
    loaded: boolean,
    filters: ConditionalFilterItem[],
    selected: IRow[],
    onSelect?: (selected?: IRow[] | undefined) => void,
    onUpdateData: (pagination: TableWithFilterPagination) => number | undefined = () => undefined,
    bulkSelect?: BulkSelectProps,
  ) => (
    <TableWithFilter
      {...this.props}
      rows={rows}
      pagination={pagination}
      loaded={loaded}
      calculateChecked={calculateChecked}
      unique={unique}
      filters={filters}
      title={this.props.title}
      systemName={this.props.systemName}
      columns={columns}
      onSelect={onSelect}
      onUpdateData={onUpdateData}
      selected={selected}
      bulkSelect={bulkSelect}
    >
      {this.props.children}
    </TableWithFilter>
  );

  render() {
    return <WithLibraryIntl>{(intl) => this.renderWithIntl(intl)}</WithLibraryIntl>;
  }

  renderWithIntl(intl: ReturnType<typeof useIntlWithFallback>) {
    const {
      className,
      title,
      systemName,
      toggleModal = () => undefined,
      isOpen = false,
      rows = [],
      columns,
      pagination = { count: 10 },
      loaded = false,
      filters,
      onApply,
      tabNames,
      tabTitles,
      onSelect,
      onUpdateData = () => undefined,
      selected,
      bulkSelect,
      ...props
    } = this.props;

    const modalTitle =
      title ||
      (typeof systemName === 'string' && systemName.length > 0
        ? intl.formatMessage(messages.tagModalTagsFor, { systemName })
        : intl.formatMessage(messages.tagModalTags));
    const tabs = tabTitles ?? tabNames;
    const isTabbed = Array.isArray(tabs);
    const defaultColumns = [{ title: intl.formatMessage(messages.tagModalName) }, { title: intl.formatMessage(messages.tagModalTagSource) }];

    return (
      <Modal
        {...props}
        className={classNames('ins-c-tag-modal', className)}
        isOpen={isOpen}
        onClose={() => toggleModal(undefined, false)}
        variant="medium"
      >
        <ModalHeader title={modalTitle} />
        <ModalBody>
          {isTabbed ? (
            <Tabs activeKey={this.state.activeTabKey} onSelect={this.handleTabClick}>
              {tabs.map((item, key) => (
                <Tab
                  key={key}
                  eventKey={key}
                  title={
                    <TabTitleText>
                      {tabTitles ? item : <FormattedMessage {...messages.tagModalAll} values={{ name: tabNames?.[key] }} />}
                    </TabTitleText>
                  }
                >
                  {this.renderTable(
                    rows?.[key] as IRow[],
                    (columns?.[key] as ICell[] | undefined) ?? defaultColumns,
                    (pagination as TableWithFilterPagination[])?.[key],
                    (loaded as boolean[])?.[key],
                    (filters as ConditionalFilterItem[][])?.[key],
                    (selected as IRow[][])?.[key],
                    (onSelect as unknown as ((selected?: IRow[]) => void)[])?.[key],
                    (onUpdateData as unknown as ((pagination: TableWithFilterPagination) => number)[])?.[key],
                    (bulkSelect as BulkSelectProps[])?.[key],
                  )}
                </Tab>
              ))}
            </Tabs>
          ) : (
            this.renderTable(
              rows,
              (columns as ICell[] | undefined) ?? defaultColumns,
              pagination as TableWithFilterPagination,
              loaded as boolean,
              filters as ConditionalFilterItem[],
              selected as IRow[],
              onSelect as TableWithFilterProps['onSelect'],
              onUpdateData as TableWithFilterProps['onUpdateData'],
              bulkSelect as BulkSelectProps,
            )
          )}
        </ModalBody>
        <ModalFooter>
          {onApply && (
            <>
              <Button
                key="confirm"
                variant="primary"
                isDisabled={
                  isTabbed ? Object.values(selected || {}).every((values) => !values || values?.length === 0) : !selected || selected?.length === 0
                }
                onClick={(e) => {
                  onApply();
                  toggleModal(e, true);
                }}
              >
                {isTabbed ? <FormattedMessage {...messages.tagModalApplySelected} /> : <FormattedMessage {...messages.tagModalApplyTags} />}
              </Button>
              <Button key="cancel" variant="link" onClick={(e) => toggleModal(e, false)}>
                <FormattedMessage {...messages.tagModalCancel} />
              </Button>
            </>
          )}
        </ModalFooter>
      </Modal>
    );
  }
}

export default TagModal;
