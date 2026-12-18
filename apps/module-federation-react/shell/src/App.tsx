import './App.css';
import { createRemoteAppComponent } from '@module-federation/bridge-react';
import { loadRemote } from '@module-federation/enhanced/runtime';
import { BrowserRouter, Link, Navigate, Route, Routes } from 'react-router';

const createRemote = (id: string, label: string) =>
  createRemoteAppComponent({
    loader: () => loadRemote(id) as Promise<any>,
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

const App = () => {
  return (
    <BrowserRouter>
      <nav className="nav">
        <Link to="/market-data">Market Data</Link>
        <Link to="/market-data/AAPL">Market Data Details</Link>
        <Link to="/portfolio">Portfolio</Link>
        <Link to="/trading">Trading</Link>
      </nav>
      <Routes>
        <Route path="/" element={<Navigate replace to="/market-data" />} />
        <Route path="/market-data" element={<MarketDataApp basename="/market-data" />} />
        <Route path="/market-data/:id/*" element={<MarketDataDetailsApp basename="/market-data" />} />
        <Route path="/portfolio/*" element={<PortfolioApp basename="/portfolio" />} />
        <Route path="/trading/*" element={<TradingApp basename="/trading" />} />
      </Routes>
    </BrowserRouter>
  );
};

export default App;
