import type { Meta, StoryObj } from '@storybook/react-webpack5';
import { expect, fn, screen, within } from 'storybook/test';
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
  // A stale noun-only translation must not leak into any missing tag-table messages.
  'components.tableWithFilter.tags': 'libellés',
};

// Deliver a catalog through the host IntlProvider only after checking the initial UI.
const deferredCatalog = (messages: Record<string, string> = translations) => {
  let deliver!: (messages: Record<string, string>) => void;
  const catalog = new Promise<Record<string, string>>((resolve) => {
    deliver = resolve;
  });
  return { catalog, deliver: () => deliver(messages) };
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
  { item: { type: 'checkbox', id: 'status', value: 'state', label: 'Status', filterValues }, menuId: 'Filter by Status' },
  { item: { type: 'radio', value: 'health', label: 'Health', filterValues: { ...filterValues, ouiaId: undefined } }, menuId: 'Filter by Health' },
  { item: { type: 'singleSelect', label: 'Source', filterValues }, menuId: 'Filter by Source' },
  {
    item: { type: 'singleSelect', id: 'region', label: 'Region', filterValues: { ...filterValues, placeholder: 'Choose a region' } },
    menuId: 'Choose a region',
  },
] as const;
const SelectFilters = () => filters.map(({ item }) => <ConditionalFilter key={item.label} items={[item]} />);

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
      for (const { item, menuId } of filters) {
        const placeholder = 'placeholder' in item.filterValues ? item.filterValues.placeholder : `${prefix} ${item.label}`;
        const toggle = await canvas.findByText(placeholder);
        await expect(toggle).toBeVisible();
        await userEvent.click(toggle);
        const list = await screen.findByRole(item.type === 'checkbox' ? 'menu' : 'listbox', { name: 'Options menu' });
        await expect(list.closest('[data-ouia-component-type="PF6/Select"]')).toHaveAttribute('data-ouia-component-id', menuId);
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
    hasAnimations={false}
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
    await expect(await dialog.findByRole('heading', { name: 'Tags for example.com' })).toBeVisible();
    await userEvent.click(dialog.getByRole('tab', { name: 'All Groups' }));
    await expect(dialog.getByRole('tab', { name: 'All Groups' })).toHaveAttribute('aria-selected', 'true');
    await expect(dialog.getByRole('columnheader', { name: 'Name' })).toBeVisible();
    await expect(dialog.getByRole('columnheader', { name: 'Tag source' })).toBeVisible();

    deliver();
    await expect(await dialog.findByRole('heading', { name: 'Étiquettes pour example.com' })).toBeVisible();
    await expect(dialog.getByRole('columnheader', { name: 'Nom' })).toBeVisible();
    await expect(dialog.getByRole('columnheader', { name: 'Source des étiquettes' })).toBeVisible();
    await expect(dialog.getByRole('tab', { name: 'All Groups' })).toHaveAttribute('aria-selected', 'true');
    await expect(dialog.getByText('Example tag')).toBeVisible();

    await userEvent.click(dialog.getByRole('tab', { name: 'All Systems' }));
    await expect(dialog.getByText('This filter criteria matches no tags. Try changing your filter settings.')).toBeVisible();
    await expect(dialog.getByRole('grid', { name: 'example.com tags' })).toBeVisible();
    await expect(dialog.getByRole('heading', { name: 'No tags found' })).toBeVisible();
  },
};

export const TranslatedTagTableEmptyState: Story = {
  render: () => (
    <IntlProvider
      locale="en"
      messages={{
        ...translations,
        'components.tableWithFilter.defaultTableName': 'Étiquettes de {systemName}',
        'components.tableWithFilter.noTags': 'Aucune étiquette trouvée',
        'components.tableWithFilter.noMatchingTags': 'Les filtres ne correspondent à aucune étiquette. <br></br> Modifiez les filtres.',
      }}
    >
      <TagModal isOpen hasAnimations={false} systemName="example.com" rows={[]} pagination={pagination} loaded toggleModal={toggleModal} />
    </IntlProvider>
  ),
  play: async () => {
    const dialog = within(await screen.findByRole('dialog'));
    await expect(dialog.getByText('Les filtres ne correspondent à aucune étiquette. Modifiez les filtres.')).toBeVisible();
    await expect(dialog.getByRole('grid', { name: 'Étiquettes de example.com' })).toBeVisible();
    await expect(dialog.getByRole('heading', { name: 'Aucune étiquette trouvée' })).toBeVisible();
  },
};

export const TranslatedTagModalWithoutSystemName: Story = {
  render: () => (
    <IntlProvider locale="en" messages={{ 'components.tagModal.tags': 'Toutes les étiquettes' }}>
      <TagModal isOpen hasAnimations={false} rows={tags} pagination={pagination} loaded toggleModal={toggleModal} />
    </IntlProvider>
  ),
  play: async () => {
    const dialog = within(await screen.findByRole('dialog'));
    const heading = dialog.getByRole('heading', { level: 1 });
    const grid = dialog.getByRole('grid');

    await expect(heading).toHaveAccessibleName('Toutes les étiquettes');
    await expect(grid).toHaveAccessibleName('Toutes les étiquettes');
    await expect(heading).not.toHaveAccessibleName(/undefined/i);
    await expect(grid).not.toHaveAccessibleName(/undefined/i);
  },
};

const CustomTagModal = () => (
  <TagModal
    isOpen
    hasAnimations={false}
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
    const { catalog, deliver } = deferredCatalog({
      ...translations,
      'components.tableWithFilter.noEntities': 'Aucun élément de type {entityName}',
      'components.tableWithFilter.noMatches': 'Aucun résultat pour {entityName}. <br></br> Modifiez les filtres.',
    });
    await mount(
      <LateCatalog catalog={catalog}>
        <CustomTagModal />
      </LateCatalog>,
    );
    const dialog = within(await screen.findByRole('dialog'));
    await expect(await dialog.findByRole('heading', { name: 'No widgets found' })).toBeVisible();
    deliver();
    await expect(await dialog.findByRole('heading', { name: 'Aucun élément de type widgets' })).toBeVisible();
    await expect(dialog.getByRole('heading', { name: 'My tag picker' })).toBeVisible();
    await expect(dialog.getByRole('grid', { name: 'My tag picker' })).toBeVisible();
    await expect(dialog.getByRole('columnheader', { name: 'Widget key' })).toBeVisible();
    await expect(dialog.getByText('Aucun résultat pour widgets. Modifiez les filtres.')).toBeVisible();
  },
};
