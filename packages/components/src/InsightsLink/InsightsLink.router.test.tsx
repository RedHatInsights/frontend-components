import '@testing-library/jest-dom';

import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import InsightsLink from './InsightsLink';

jest.mock('../useChrome', () => ({
  __esModule: true,
  default: () => ({ getApp: () => 'inventory', getBundle: () => 'insights' }),
}));

it.each([false, true])('opens the Inventory system through the host router (preview=%s)', async (preview) => {
  const path = `${preview ? '/preview' : ''}/insights/inventory/systems/system-1`;
  render(
    <MemoryRouter>
      <InsightsLink app="inventory" to={{ pathname: '/systems/system-1', search: '?tab=details' }} preview={preview}>
        Open system
      </InsightsLink>
      <Routes>
        <Route path={path} element={<h1>System details</h1>} />
        <Route path="*" element={<h1>Inventory list</h1>} />
      </Routes>
    </MemoryRouter>,
  );
  const link = screen.getByRole('link', { name: 'Open system' });
  expect(link).toHaveAttribute('href', `${path}?tab=details`);
  fireEvent.click(link);
  expect(await screen.findByRole('heading', { name: 'System details' })).toBeInTheDocument();
});
