import './app/globals.css';
import { useEffect } from 'react';
import { BrowserRouter, Route, Routes } from 'react-router';
import Header from './app/layout/Header';
import TradingPage from './app/features/TradingPage';

const App = () => {
  useEffect(() => {
    document.title = 'Trading MFE: Fintech Federation App';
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
                <TradingPage />
              </main>
            </div>
          }
        />
      </Routes>
    </BrowserRouter>
  );
};

export default App;
