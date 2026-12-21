import '@testing-library/jest-dom';

import { fireEvent, render, screen } from '@testing-library/react';
import PropTypes from 'prop-types';
import React from 'react';
import { MemoryRouter, Route, Routes, useLocation } from 'react-router-dom';
import useInsightsNavigate from './useInsightsNavigate';

function VulnerabilityDetails({ preview }) {
  const navigate = useInsightsNavigate('inventory', preview);
  return (
    <button type="button" onClick={() => navigate('/system-1?appName=vulnerabilities')}>
      Open affected system
    </button>
  );
}

VulnerabilityDetails.propTypes = { preview: PropTypes.bool.isRequired };

function InventoryDetails() {
  const { search } = useLocation();
  return (
    <main>
      <h1>Inventory system</h1>
      <output aria-label="Selected application">{new URLSearchParams(search).get('appName')}</output>
    </main>
  );
}

afterEach(() => {
  jest.restoreAllMocks();
});

it.each(['', '/preview'])('carries the Vulnerability app selection into Inventory (prefix=%s)', async (prefix) => {
  jest.replaceProperty(window, 'insights', { chrome: { getBundle: () => 'insights' } });
  render(
    <MemoryRouter initialEntries={[`${prefix}/insights/vulnerability/cves/sample-cve`]}>
      <Routes>
        <Route path={`${prefix}/insights/vulnerability/cves/:id`} element={<VulnerabilityDetails preview={Boolean(prefix)} />} />
        <Route path={`${prefix}/insights/inventory/system-1`} element={<InventoryDetails />} />
      </Routes>
    </MemoryRouter>,
  );

  fireEvent.click(screen.getByRole('button', { name: 'Open affected system' }));
  expect(await screen.findByRole('heading', { name: 'Inventory system' })).toBeInTheDocument();
  expect(screen.getByLabelText('Selected application')).toHaveTextContent('vulnerabilities');
});
