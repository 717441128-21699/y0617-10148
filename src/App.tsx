import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Sidebar from '@/components/layout/Sidebar';
import Header from '@/components/layout/Header';
import Workbench from '@/pages/Workbench';
import Terminology from '@/pages/Terminology';
import Analytics from '@/pages/Analytics';
import Settings from '@/pages/Settings';
import Archive from '@/pages/Archive';

export default function App() {
  return (
    <Router>
      <div className="flex h-screen w-screen overflow-hidden bg-neutral-100">
        <Sidebar />
        <div className="flex flex-1 flex-col overflow-hidden">
          <Header />
          <main className="flex-1 overflow-auto">
            <Routes>
              <Route path="/" element={<Navigate to="/workbench" replace />} />
              <Route path="/workbench" element={<Workbench />} />
              <Route path="/terminology" element={<Terminology />} />
              <Route path="/analytics" element={<Analytics />} />
              <Route path="/archive" element={<Archive />} />
              <Route path="/settings" element={<Settings />} />
              <Route path="*" element={<Navigate to="/workbench" replace />} />
            </Routes>
          </main>
        </div>
      </div>
    </Router>
  );
}
