
import { BrowserRouter as Router, Route, Routes } from 'react-router-dom';
import AuthModal from './components/AuthModal/AuthModal';



function App() {
  return (
    <Router
        future={{
          v7_startTransition: true,
          v7_relativeSplatPath: true,
        }}
      >
      <Routes>
        <Route path="/login" element={<AuthModal initialMode="login" />} />
        <Route path="/register" element={<AuthModal initialMode="register" />} />
        <Route path="/dashboard" element={<div>Dashboard Page (Placeholder)</div>} />
        <Route path="/" element={<div>Home Page (Placeholder)</div>} />
      </Routes>
    </Router>
  );
}

export default App;
