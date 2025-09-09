
import { BrowserRouter as Router, Route, Routes } from 'react-router-dom';
import LoginPage from './pages/Login';



function App() {
  return (
    <Router
        future={{
          v7_startTransition: true,
          v7_relativeSplatPath: true,
        }}
      >
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        {/* Add other routes here */}
        <Route path="/" element={<div>Home Page (Placeholder)</div>} />
      </Routes>
    </Router>
  );
}

export default App;
