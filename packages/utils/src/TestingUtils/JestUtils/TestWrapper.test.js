import '@testing-library/jest-dom';

import { render, screen } from '@testing-library/react';
import React from 'react';
import { Route, useParams } from 'react-router-dom';
import TestWrapper from './TestWrapper';

function SystemDetails() {
  const { systemId } = useParams();
  return <h1>System {systemId}</h1>;
}

it('renders the test component in its matched route and supplies route parameters', () => {
  render(
    <TestWrapper componentPath="/systems/:systemId" routerProps={{ initialEntries: ['/systems/system-1'] }}>
      <SystemDetails />
    </TestWrapper>,
  );

  expect(screen.getByRole('heading', { name: 'System system-1' })).toBeInTheDocument();
});

it('still accepts nested route declarations', () => {
  render(
    <TestWrapper componentPath="/systems" routerProps={{ initialEntries: ['/systems/system-2'] }}>
      <>
        <Route path=":systemId" element={<SystemDetails />} />
      </>
    </TestWrapper>,
  );

  expect(screen.getByRole('heading', { name: 'System system-2' })).toBeInTheDocument();
});

it.each([0, 'placeholder'])('ignores a %p placeholder in a nested route declaration fragment', (placeholder) => {
  render(
    <TestWrapper componentPath="/systems" routerProps={{ initialEntries: ['/systems/system-3'] }}>
      <>
        {placeholder}
        <>
          <Route path=":systemId" element={<SystemDetails />} />
        </>
      </>
    </TestWrapper>,
  );

  expect(screen.getByRole('heading', { name: 'System system-3' })).toBeInTheDocument();
});

it('renders a fragment with only text as route content', () => {
  render(
    <TestWrapper componentPath="/systems" routerProps={{ initialEntries: ['/systems'] }}>
      <>Systems overview</>
    </TestWrapper>,
  );

  expect(screen.getByText('Systems overview')).toBeInTheDocument();
});
