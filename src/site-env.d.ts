/** vite.config.ts의 define으로 site.config.json 값이 들어온다 */
declare const __SITE_URL__: string;
declare const __GA_MEASUREMENT_ID__: string;
declare const __ADSENSE_CLIENT__: string;
declare const __ADS_ENABLED__: boolean;
declare const __AD_SLOTS__: Record<'top' | 'middle' | 'bottom', string>;
