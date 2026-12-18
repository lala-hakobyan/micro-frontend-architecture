import './App.css';
import { BrowserRouter, Route, Routes } from 'react-router';

const App = () => {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<div className="content">This is Trading</div>} />
      </Routes>
    </BrowserRouter>
  );
};

export default App;
