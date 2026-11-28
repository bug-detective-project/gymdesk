import React, { useEffect, useRef, useState } from 'react';
import { Route, Routes, useLocation } from 'react-router';
import Sidebar from './components/Sidebar';
import TopBar from './components/TopBar';

function Soon(props) {
  return (
    <div className="head">
      <h1>{props.title}</h1>
    </div>
  );
}

function App() {
  const [menuOpen, setMenuOpen] = useState(false);
  const menuButton = useRef(null);
  const location = useLocation();

  // The drawer of small screens closes with Escape, and the focus goes back to its button.
  useEffect(
    function () {
      if (!menuOpen) {
        return undefined;
      }
      function onKey(event) {
        if (event.key === 'Escape') {
          setMenuOpen(false);
          if (menuButton.current) {
            menuButton.current.focus();
          }
        }
      }
      document.addEventListener('keydown', onKey);
      return function () {
        document.removeEventListener('keydown', onKey);
      };
    },
    [menuOpen],
  );

  function closeMenu() {
    setMenuOpen(false);
  }

  return (
    <div className="shell">
      <Sidebar open={menuOpen} onNavigate={closeMenu} onClose={closeMenu} />
      <div className="shell__main">
        <TopBar
          menuOpen={menuOpen}
          menuRef={menuButton}
          onMenu={function () {
            setMenuOpen(!menuOpen);
          }}
        />
        <main className="content" key={location.pathname}>
          <Routes>
            <Route path="/" element={<Soon title="Check-in" />} />
            <Route path="/members" element={<Soon title="Members" />} />
            <Route path="/members/new" element={<Soon title="Add member" />} />
            <Route path="/members/:id" element={<Soon title="Member" />} />
            <Route path="/plans" element={<Soon title="Plans" />} />
            <Route path="/billing" element={<Soon title="Billing" />} />
            <Route path="/reports" element={<Soon title="Attendance" />} />
            <Route path="*" element={<Soon title="Not found" />} />
          </Routes>
        </main>
      </div>
    </div>
  );
}

export default App;
