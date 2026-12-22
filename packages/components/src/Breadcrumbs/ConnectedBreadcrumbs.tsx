import React, { useEffect } from 'react';
import * as router from 'react-router-dom';
import Breadcrumbs, { BreadcrumbItem, BreadcrumbsProps } from './Breadcrumbs';

export interface ConnectedBreadcrumbsProps extends BreadcrumbsProps {
  mappings?: { [key: string]: string };
}

// Keep the existing v5 path without asking Webpack for exports absent in v6/v7.
const useLegacyHistory = Reflect.get(router, 'useHistory') as (() => { go: (delta: number) => void }) | undefined;
const useLegacyRouteMatch = Reflect.get(router, 'useRouteMatch') as (() => { path: string }) | undefined;
const useModernNavigate = Reflect.get(router, 'useNavigate') as typeof router.useNavigate;

interface ConnectedTrail {
  items: React.ReactNode[];
  go: (delta: number) => void;
}

function useModernTrail({ current, mappings }: ConnectedBreadcrumbsProps): ConnectedTrail {
  const { pathname } = router.useLocation();
  const navigate = useModernNavigate();
  const segments = pathname.split('/').filter(Boolean).slice(1);
  return {
    items: !current && mappings ? segments.map((segment, key) => mappings[key] || segment) : [...segments.slice(0, -1), current],
    go: navigate,
  };
}

function useLegacyTrail({ current, mappings }: ConnectedBreadcrumbsProps): ConnectedTrail {
  const history = useLegacyHistory!();
  const match = useLegacyRouteMatch!();
  const { pathname } = router.useLocation();
  if (!current && mappings) {
    const root = match.path.split('/').slice(2);
    const rest = pathname.substring(match.path.length).split('/').slice(1);
    return { items: [...root, ...rest.map((item, key) => mappings[key] || item)], go: (delta) => history.go(delta) };
  }
  return { items: [...pathname.split('/').slice(2, -1), current], go: (delta) => history.go(delta) };
}

const useConnectedTrail = useLegacyHistory && useLegacyRouteMatch ? useLegacyTrail : useModernTrail;

/** @deprecated Use PatternFly Breadcrumb directly. */
const ConnectedBreadcrumbs = (props: ConnectedBreadcrumbsProps) => {
  const { items, go } = useConnectedTrail(props);
  useEffect(() => {
    console.warn('This component will be removed in future release (next month March), do not use it anymore!');
  }, []);

  return (
    <Breadcrumbs
      {...props}
      items={items.slice(0, -1).map((item) => ({ title: item, navigate: item }) as unknown as BreadcrumbItem)}
      onNavigate={(_event, _item, key) => go(-key)}
      current={items.slice(-1)[0]}
    />
  );
};

export default ConnectedBreadcrumbs;
