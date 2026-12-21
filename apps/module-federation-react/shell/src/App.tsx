import './globals.css';
import { useEffect } from 'react';
import { createRemoteAppComponent } from '@module-federation/bridge-react';
import { loadRemote } from '@module-federation/enhanced/runtime';
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router';
import { attachHoverPreload } from './features/preload/hoverPreload';
import { isPreloadEnabled } from './features/preload/preloadConfig';
import { preloadPredictedNextRemote } from './features/preload/remotePreload';
import {
  markRemoteLoading,
  markRemoteReady,
  waitForLcp,
  waitForNextPaint,
  waitForRemoteReady,
} from './features/preload/remoteReady';

const createRemote = (id: string, label: string) =>
  createRemoteAppComponent({
    loader: async () => {
      markRemoteLoading();
      const remoteModule = await loadRemote(id);
      markRemoteReady();
      return remoteModule as any;
    },
    loading: <div>Loading {label}...</div>,
    fallback: ({ error }) => (
      <div>
        {label} error: {error.message}
      </div>
    ),
  });

const MarketDataApp = createRemote('market_data_mfe/export-app', 'Market Data');
const MarketDataDetailsApp = createRemote('market_data_details_mfe/export-app', 'Market Data Details');
const PortfolioApp = createRemote('portfolio_mfe/export-app', 'Portfolio');
const TradingApp = createRemote('trading_mfe/export-app', 'Trading');

const PredictiveRemotePreload = () => {
  const { pathname } = useLocation();

  useEffect(() => {
    if (!isPreloadEnabled('hover')) {
      return;
    }

    return attachHoverPreload();
  }, []);

  useEffect(() => {
    if (!isPreloadEnabled('onLoad')) {
      return;
    }

    let cancelled = false;

    const startPredictedPreload = async () => {
      await waitForRemoteReady();
      await waitForLcp();
      await waitForNextPaint();

      if (!cancelled) {
        preloadPredictedNextRemote(pathname);
      }
    };

    void startPredictedPreload();

    return () => {
      cancelled = true;
    };
  }, [pathname]);

  return null;
};

const App = () => {
  return (
    <BrowserRouter>
      <PredictiveRemotePreload />
      <div className="min-h-full flex flex-col antialiased">
        <Routes>
          <Route path="/" element={<Navigate replace to="/market-data" />} />
          <Route path="/market-data" element={<MarketDataApp basename="/market-data" />} />
          <Route path="/market-data/:id/*" element={<MarketDataDetailsApp basename="/market-data" />} />
          <Route path="/portfolio/*" element={<PortfolioApp basename="/portfolio" />} />
          <Route path="/trading/*" element={<TradingApp basename="/trading" />} />
        </Routes>
      </div>
    </BrowserRouter>
  );
};

export default App;
