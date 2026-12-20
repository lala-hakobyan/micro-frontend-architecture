import './app/globals.css';
import { BrowserRouter, Route, Routes, useParams } from 'react-router';
import Header from './app/layout/Header';
import AssetDetailsPage from './app/features/AssetPage';

const MarketDataDetailsRoute = () => {
  const { id = '' } = useParams();

  return (
    <div className="min-h-full flex flex-col antialiased">
      <Header />
      <AssetDetailsPage assetId={id} />
    </div>
  );
};

const App = () => {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/:id" element={<MarketDataDetailsRoute />} />
      </Routes>
    </BrowserRouter>
  );
};

export default App;
