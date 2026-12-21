import './app/globals.css';
import { useEffect } from 'react';
import { BrowserRouter, Route, Routes } from 'react-router';
import Header from './app/layout/Header';
import MarketDataPage from './app/features/MarketDataPage';

const App = () => {
  useEffect(() => {
    document.title = 'Market Data MFE: Fintech Federation App';
  }, []);

  return (
    <BrowserRouter>
      <Routes>
        <Route
          path="/"
          element={
            <div className="min-h-full flex flex-col antialiased">
              <Header />
              <main className="container mx-auto flex flex-col items-center p-6">
                <MarketDataPage />
              </main>
            </div>
          }
        />
      </Routes>
    </BrowserRouter>
  );
};

export default App;
