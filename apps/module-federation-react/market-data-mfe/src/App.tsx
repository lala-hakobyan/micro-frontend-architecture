import './app/globals.css';
import { BrowserRouter, Route, Routes } from 'react-router';
import Header from './app/layout/Header';
import MarketDataPage from './app/features/MarketDataPage';

const App = () => {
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
