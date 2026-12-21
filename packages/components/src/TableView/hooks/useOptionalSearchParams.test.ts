import { type PropsWithChildren, createElement } from 'react';
import { act, renderHook, waitFor } from '@testing-library/react';
import { MemoryRouter, useLocation, useNavigate } from 'react-router-dom';
import { useOptionalSearchParams } from './useOptionalSearchParams';

function WithRouter({ children }: PropsWithChildren) {
  return createElement(MemoryRouter, { initialEntries: ['/systems?page=2&name=original'] }, children);
}

it('synchronizes a table filter with the URL and restores it on Back', async () => {
  const { result } = renderHook(() => ({ filter: useOptionalSearchParams(), location: useLocation(), navigate: useNavigate() }), {
    wrapper: WithRouter,
  });
  expect(result.current.filter.isRouterAvailable).toBe(true);
  expect(result.current.filter.searchParams.get('name')).toBe('original');

  act(() => {
    result.current.filter.setSearchParams((previous) => {
      const next = new URLSearchParams(previous);
      next.set('name', 'updated system');
      return next;
    });
  });
  await waitFor(() => expect(result.current.location.search).toBe('?page=2&name=updated+system'));

  act(() => {
    result.current.navigate(-1);
  });
  await waitFor(() => expect(result.current.filter.searchParams.get('name')).toBe('original'));
  expect(result.current.location.search).toBe('?page=2&name=original');
});

it('uses local filter state without changing the browser URL outside a router', () => {
  const originalUrl = window.location.href;
  const { result } = renderHook(useOptionalSearchParams);
  expect(result.current.isRouterAvailable).toBe(false);

  act(() => {
    result.current.setSearchParams(() => new URLSearchParams({ name: 'local' }));
  });
  expect(result.current.searchParams.get('name')).toBe('local');
  expect(window.location.href).toBe(originalUrl);
});
