import React, { useState } from 'react';
import Layout from './components/Layout';
import Dashboard from './pages/Dashboard';
import AlgorithmPage from './pages/AlgorithmPage';
import GraphColoringPage from './pages/GraphColoringPage';
import ComparisonPage from './pages/ComparisonPage';

export default function App() {
  const [activePage, setActivePage] = useState('dashboard');

  const renderPage = () => {
    switch (activePage) {
      case 'dashboard':
        return <Dashboard onNavigate={setActivePage} />;
      case 'minimax':
        return <AlgorithmPage isAlphaBeta={false} />;
      case 'alphabeta':
        return <AlgorithmPage isAlphaBeta={true} />;
      case 'graphcolor':
        return <GraphColoringPage />;
      case 'comparison':
        return <ComparisonPage />;
      default:
        return <Dashboard onNavigate={setActivePage} />;
    }
  };

  return (
    <Layout activePage={activePage} setActivePage={setActivePage}>
      {renderPage()}
    </Layout>
  );
}
