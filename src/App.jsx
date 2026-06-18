import { useState } from 'react';
import Header from './components/Header';
import Sidebar from './components/Sidebar';
import MainPanel from './components/MainPanel';
import { SECTION_CONTENT } from './data/sections';
import './App.css';

export default function App() {
  const [activeSection, setActiveSection] = useState('overview');
  const { cards } = SECTION_CONTENT[activeSection];

  return (
    <div className="app">
      <Header />
      <Sidebar activeSection={activeSection} onNavigate={setActiveSection} />
      <MainPanel cards={cards} />
    </div>
  );
}
