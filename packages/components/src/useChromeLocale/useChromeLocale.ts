import { ChromeAPI } from '@redhat-cloud-services/types';
import useChrome from '../useChrome';

/** Returns the locale resolved by Chrome for rendering. */
const useChromeLocale = (): ChromeAPI['locale'] => useChrome().locale;

export default useChromeLocale;
