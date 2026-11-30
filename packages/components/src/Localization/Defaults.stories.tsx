import type { Meta, StoryObj } from '@storybook/react-webpack5';
import { expect, fn, screen, waitFor, within } from 'storybook/test';
import { PropsWithChildren, useEffect, useState } from 'react';
import { IntlProvider } from 'react-intl';
import ConditionalFilter from '../ConditionalFilter';
import Maintenance from '../Maintenance';
import TableToolbar from '../TableToolbar';
import TagModal from '../TagModal';

const meta = { title: 'Components/Localization/Defaults' } satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;

const translations = {
  'components.conditionalFilter.filterBy': 'Filtrer par {label}',
  'components.tagModal.tagsFor': 'Étiquettes pour {systemName}',
  'components.tagModal.name': 'Nom',
  'components.tagModal.tagSource': 'Source des étiquettes',
  'components.tableWithFilter.defaultTableName': 'Étiquettes de {systemName}',
  'components.tableWithFilter.noTags': 'Aucune étiquette trouvée',
  'components.tableWithFilter.noEntities': 'Aucun élément de type {entityName}',
  'components.tableWithFilter.noMatches': 'Aucun résultat pour {entityName}. <br></br> Modifiez les filtres.',
  // Omit components.tableWithFilter.noMatchingTags to exercise partial-catalog fallback.
};

// Deliver a catalog through the host IntlProvider only after checking the initial UI.
const deferredCatalog = () => {
  let deliver!: (messages: Record<string, string>) => void;
  const catalog = new Promise<Record<string, string>>((resolve) => {
    deliver = resolve;
  });
  return { catalog, deliver: () => deliver(translations) };
};

const LateCatalog = ({ catalog, children }: PropsWithChildren<{ catalog: Promise<Record<string, string>> }>) => {
  const [messages, setMessages] = useState<Record<string, string>>({});
  useEffect(() => {
    void catalog.then(setMessages);
  }, [catalog]);

  return (
    <IntlProvider locale="en" messages={messages}>
      {children}
    </IntlProvider>
  );
};

export const EnglishMaintenanceDefault: Story = {
  render: () => <Maintenance />,
  play: async ({ canvas }) => {
    await expect(canvas.getByText(/unavailable from 10am to 12am UTC \(6am-8am EST\)\./)).toBeVisible();
  },
};

export const EnglishMaintenanceCustomTime: Story = {
  render: () => <Maintenance startTime="12am" endTime="2am" />,
  play: async ({ canvas }) => {
    await expect(canvas.getByText(/unavailable from 10am to 12am UTC \(12am-2am EST\)\./)).toBeVisible();
  },
};

export const EnglishSelections: Story = {
  render: () => (
    <>
      {[0, 1, 2].map((selected) => (
        <TableToolbar key={selected} selected={selected} />
      ))}
    </>
  ),
  play: async ({ canvas }) => {
    for (const selected of [0, 1, 2]) {
      await expect(canvas.getByText(`${selected} Selected`)).toBeVisible();
    }
  },
};

const filterValues = { onChange: fn(), items: [{ label: 'Active', value: 'active' }] };
const filters = [
  { type: 'checkbox', label: 'Status', filterValues },
  { type: 'radio', label: 'Health', filterValues },
  { type: 'singleSelect', label: 'Source', filterValues },
] as const;
const SelectFilters = () => filters.map((item) => <ConditionalFilter key={item.type} items={[item]} />);

export const LateFilterCatalog: Story = {
  render: () => <SelectFilters />,
  play: async ({ mount, userEvent }) => {
    const { catalog, deliver } = deferredCatalog();
    const canvas = await mount(
      <LateCatalog catalog={catalog}>
        <SelectFilters />
      </LateCatalog>,
    );
    const checkMenuIds = async (prefix: string) => {
      for (const { type, label } of filters) {
        const toggle = await canvas.findByText(`${prefix} ${label}`);
        await userEvent.click(toggle);
        const list = await screen.findByRole(type === 'checkbox' ? 'menu' : 'listbox', { name: 'Options menu' });
        await expect(list.closest('[data-ouia-component-type="PF6/Select"]')).toHaveAttribute('data-ouia-component-id', `Filter by ${label}`);
        await userEvent.click(toggle);
      }
    };

    await checkMenuIds('Filter by');
    deliver();
    await checkMenuIds('Filtrer par');
  },
};

const toggleModal = fn();
const tags = [{ cells: ['Example tag', 'Inventory'] }];
const pagination = { count: 1, page: 1, perPage: 10 };

const TabbedTagModal = () => (
  <TagModal
    isOpen
    systemName="example.com"
    rows={[[], tags]}
    pagination={[pagination, pagination]}
    loaded={[true, true]}
    tabNames={['Systems', 'Groups']}
    toggleModal={toggleModal}
  />
);

export const LateTagModalCatalog: Story = {
  render: () => <TabbedTagModal />,
  play: async ({ mount, userEvent }) => {
    const { catalog, deliver } = deferredCatalog();
    await mount(
      <LateCatalog catalog={catalog}>
        <TabbedTagModal />
      </LateCatalog>,
    );
    const dialog = within(await screen.findByRole('dialog'));
    await waitFor(() => expect(dialog.getByRole('heading', { name: 'Tags for example.com' })).toBeVisible());
    await userEvent.click(dialog.getByRole('tab', { name: 'All Groups' }));
    const groups = dialog.getByRole('tab', { name: 'All Groups' });
    await expect(groups).toHaveAttribute('aria-selected', 'true');
    await expect(dialog.getByRole('columnheader', { name: 'Name' })).toBeVisible();
    await expect(dialog.getByRole('columnheader', { name: 'Tag source' })).toBeVisible();

    deliver();
    await expect(await dialog.findByRole('heading', { name: 'Étiquettes pour example.com' })).toBeVisible();
    await expect(dialog.getByRole('columnheader', { name: 'Nom' })).toBeVisible();
    await expect(dialog.getByRole('columnheader', { name: 'Source des étiquettes' })).toBeVisible();
    await expect(groups).toHaveAttribute('aria-selected', 'true');
    await expect(dialog.getByText('Example tag')).toBeVisible();

    await userEvent.click(dialog.getByRole('tab', { name: 'All Systems' }));
    await expect(dialog.getByRole('grid', { name: 'Étiquettes de example.com' })).toBeVisible();
    await expect(dialog.getByRole('heading', { name: 'Aucune étiquette trouvée' })).toBeVisible();
    await expect(dialog.getByText(/This filter criteria matches no tags\./)).toBeVisible();
  },
};

const CustomTagModal = () => (
  <TagModal
    isOpen
    title="My tag picker"
    entityName="widgets"
    columns={['Widget key']}
    rows={[]}
    pagination={pagination}
    loaded
    toggleModal={toggleModal}
  />
);

export const LateCustomTagModalCatalog: Story = {
  render: () => <CustomTagModal />,
  play: async ({ mount }) => {
    const { catalog, deliver } = deferredCatalog();
    await mount(
      <LateCatalog catalog={catalog}>
        <CustomTagModal />
      </LateCatalog>,
    );
    const dialog = within(await screen.findByRole('dialog'));
    await waitFor(() => expect(dialog.getByRole('heading', { name: 'No widgets found' })).toBeVisible());
    deliver();
    await expect(await dialog.findByRole('heading', { name: 'Aucun élément de type widgets' })).toBeVisible();
    await expect(dialog.getByRole('heading', { name: 'My tag picker' })).toBeVisible();
    await expect(dialog.getByRole('grid', { name: 'My tag picker' })).toBeVisible();
    await expect(dialog.getByRole('columnheader', { name: 'Widget key' })).toBeVisible();
    await expect(dialog.getByText(/Aucun résultat pour widgets\./)).toBeVisible();
  },
};
