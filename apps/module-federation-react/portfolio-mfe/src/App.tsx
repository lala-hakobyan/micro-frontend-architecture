import './app/globals.css';
import { useEffect } from 'react';
import { BrowserRouter, Route, Routes } from 'react-router';
import Header from './app/layout/Header';
import PortfolioPage from './app/features/PortfolioPage';

const App = () => {
  useEffect(() => {
    document.title = 'Portfolio MFE: Fintech Federation App';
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
                <PortfolioPage />
              </main>
            </div>
          }
        />
      </Routes>
    </BrowserRouter>
  );
};

export default App;
