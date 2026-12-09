import React from 'react';
import type { Meta, StoryObj } from '@storybook/react-webpack5';
import { expect, fn, within } from 'storybook/test';
import TagModal from './TagModal';

const meta = {
  title: 'Components/TagModal',
  component: TagModal,
  args: {
    title: 'Tags',
    isOpen: true,
    toggleModal: fn(),
    loaded: [true],
    columns: [[{ title: 'Name' }, { title: 'Tag source' }]],
    rows: [
      [
        { id: 'env', cells: ['env=production', 'Inventory'] },
        { id: 'team', cells: ['team=platform', 'Inventory'] },
      ],
    ],
    pagination: [{ count: 2, page: 1, perPage: 10 }],
  },
} satisfies Meta<typeof TagModal>;

export default meta;

type Story = StoryObj<typeof meta>;

export const TabNames: Story = {
  args: { tabNames: ['tags'] },
  play: async ({ canvasElement }) => {
    const body = within(canvasElement.ownerDocument.body);
    await expect(body.getByRole('tab', { name: 'All tags' })).toBeInTheDocument();
  },
};

export const CompleteTabTitles: Story = {
  args: { tabTitles: ['Toutes les étiquettes'] },
  play: async ({ canvasElement }) => {
    const body = within(canvasElement.ownerDocument.body);
    await expect(body.getByRole('tab', { name: 'Toutes les étiquettes' })).toBeInTheDocument();
    await expect(body.queryAllByRole('tab', { name: /^All/ })).toHaveLength(0);
  },
};

export const TabTitlesTakePrecedence: Story = {
  args: { tabNames: ['tags'], tabTitles: [<span key="localized">Toutes les étiquettes</span>] },
  play: async ({ canvasElement }) => {
    const body = within(canvasElement.ownerDocument.body);
    await expect(body.getByRole('tab', { name: 'Toutes les étiquettes' })).toBeInTheDocument();
    await expect(body.queryByRole('tab', { name: 'All tags' })).not.toBeInTheDocument();
  },
};
