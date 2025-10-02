import type {
  ChartingLibraryWidgetOptions,
  IChartingLibraryWidget,
  LanguageCode,
  ResolutionString,
  ThemeName,
} from 'charting_library';
import { widget } from 'charting_library';
import type React from 'react';
import { useEffect, useMemo, useRef } from 'react';
import { generateChartStyling } from '~/components/charts/chartTheme';
import Datafeed from '~/components/charts/datafeed/index';
import { useSymbol } from '~/stores/symbolStore';

interface TVChartContainerProps {
  symbol?: string;
  interval?: ResolutionString;
  libraryPath?: string;
  datafeedUrl?: string;
  chartsStorageUrl?: string;
  chartsStorageApiVersion?: '1.0' | '1.1';
  clientId?: string;
  userId?: string;
  fullscreen?: boolean;
  autosize?: boolean;
  studiesOverrides?: object;
  containerId?: string;
  theme?: ThemeName; // Use 'Light' | 'Dark'
  locale?: LanguageCode;
  // Add any other specific options to control via props
}

export const TVChartContainer: React.FC<Partial<TVChartContainerProps>> = (props) => {
  const chartContainerRef = useRef<HTMLDivElement>(null);
  const tvWidgetRef = useRef<IChartingLibraryWidget | null>(null);
  const symbol = useSymbol();
  const currentSymbol = symbol?.rootSymbol;
  const customThemeDefinition = useMemo(() => {
    if (typeof window !== 'undefined') {
      return generateChartStyling();
    }
    // Return a default or empty theme for SSR or if window is not available yet
    // This might need more robust handling depending on SSR setup
    return {
      customThemes: {
        light: { white: '#FFFFFF', black: '#000000' }, // Minimal fallback
        dark: { white: '#FFFFFF', black: '#000000' }, // Minimal fallback
      } as ChartingLibraryWidgetOptions['custom_themes'],
      commonOverrides: {},
    };
  }, []);

  const customTheme: ChartingLibraryWidgetOptions['custom_themes'] =
    customThemeDefinition.customThemes;
  const themeGeneratedOverrides = customThemeDefinition.commonOverrides;

  const {
    interval = '5' as ResolutionString,
    containerId = 'tv_chart_container',
    libraryPath = '/charting_library/',
    chartsStorageUrl = 'https://saveload.tradingview.com',
    chartsStorageApiVersion = '1.1',
    clientId = 'tradingview.com',
    userId = 'public_user_id',
    fullscreen = false,
    autosize = true,
    studiesOverrides = themeGeneratedOverrides,
    theme = 'Dark',
    locale = 'en',
  } = props;

  // Mount the widget only once
  useEffect(() => {
    if (!chartContainerRef.current) {
      console.error('Chart container ref not found.');
      return;
    }
    const widgetOptions: ChartingLibraryWidgetOptions = {
      symbol: currentSymbol || 'MNQ',
      datafeed: Datafeed,
      interval: interval,
      container: chartContainerRef.current,
      library_path: libraryPath,
      debug: true,
      locale: locale,
      theme: theme as ThemeName,
      disabled_features: [
        'symbol_search_hot_key',
        'use_localstorage_for_settings',
        'compare_symbol_search_spread_operators',
        'header_symbol_search',
      ],
      enabled_features: ['charting_library_debug_mode', 'tick_resolution', 'seconds_resolution'],
      charts_storage_url: chartsStorageUrl,
      charts_storage_api_version: chartsStorageApiVersion,
      client_id: clientId,
      custom_themes: customTheme,
      user_id: userId,
      fullscreen: fullscreen,
      autosize: autosize,
      studies_overrides: studiesOverrides,
      overrides: {},
    };
    tvWidgetRef.current = new widget(widgetOptions);
    tvWidgetRef.current.onChartReady(() => {
      if (tvWidgetRef.current) {
        const chart = tvWidgetRef.current.activeChart();
        chart.createStudy('Moving Average Exponential', false, false, { length: 14 });
        chart.onIntervalChanged().subscribe(null, (newInterval: ResolutionString) => {
          if (newInterval.endsWith('T')) {
            setTimeout(() => {
              if (tvWidgetRef.current) {
                tvWidgetRef.current.activeChart().resetData();
                tvWidgetRef.current.activeChart().setResolution(newInterval as ResolutionString);
              }
            }, 100);
          }
        });
      }
    });
    return () => {
      if (tvWidgetRef.current) {
        tvWidgetRef.current.remove();
        tvWidgetRef.current = null;
      }
    };
    // Only run on mount
  }, []);

  useEffect(() => {
    if (tvWidgetRef.current && currentSymbol) {
      tvWidgetRef.current.setSymbol(currentSymbol, interval as ResolutionString, () => {});
    }
  }, [currentSymbol, interval]);

  return (
    <div ref={chartContainerRef} id={containerId} className={'TVChartContainer h-full w-full'} />
  );
};
