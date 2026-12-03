import React from 'react';
import { render, screen } from '@testing-library/react';
import { ScalprumContext, ScalprumState } from '@scalprum/react-core';
import { ChromeAPI } from '@redhat-cloud-services/types';
import useChromeLocale, { useChromeLocale as namedUseChromeLocale } from './index';

type SupportedLocale = 'en' | 'fr' | 'ja' | 'ko' | 'zh-CN';
const assertLocaleType: ReturnType<typeof useChromeLocale> extends SupportedLocale
  ? SupportedLocale extends ReturnType<typeof useChromeLocale>
    ? true
    : never
  : never = true;

const Locale = () => React.createElement('span', null, useChromeLocale());

describe('useChromeLocale', () => {
  it('returns the Chrome provider locale and follows updates', () => {
    const provider = (locale: ChromeAPI['locale']) =>
      React.createElement(
        ScalprumContext.Provider,
        { value: { initialized: true, config: {}, api: { chrome: { locale } }, pluginStore: {} as ScalprumState['pluginStore'] } },
        React.createElement(Locale),
      );

    const { rerender } = render(provider('fr'));
    expect(screen.getByText('fr')).toBeTruthy();

    rerender(provider('zh-CN'));
    expect(screen.getByText('zh-CN')).toBeTruthy();
    expect(screen.queryByText('fr')).toBeNull();
  });

  it('provides the same hook as a named export', () => {
    expect(namedUseChromeLocale).toBe(useChromeLocale);
    expect(assertLocaleType).toBe(true);
  });
});
