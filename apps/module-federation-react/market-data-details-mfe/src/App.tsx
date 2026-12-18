import './App.css';
import { BrowserRouter, Route, Routes } from 'react-router';

const App = () => {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/:id" element={<div className="content">This is Market Data Details</div>} />
      </Routes>
    </BrowserRouter>
  );
};

export default App;
