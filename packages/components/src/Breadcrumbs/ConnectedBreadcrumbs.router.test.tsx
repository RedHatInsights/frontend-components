import '@testing-library/jest-dom';

import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter, useLocation } from 'react-router-dom';
import ConnectedBreadcrumbs from './ConnectedBreadcrumbs';

function CurrentPath() {
  return <output>{useLocation().pathname}</output>;
}

it('renders breadcrumbs and uses the mounted router for history navigation', async () => {
  render(
    <MemoryRouter initialEntries={['/insights/landing', '/insights/inventory/systems/detail']}>
      <ConnectedBreadcrumbs current="System detail" onNavigate={() => undefined} />
      <CurrentPath />
    </MemoryRouter>,
  );
  expect(screen.getByText('System detail')).toBeInTheDocument();
  fireEvent.click(screen.getByText('systems'));
  expect(await screen.findByText('/insights/landing')).toBeInTheDocument();
});
