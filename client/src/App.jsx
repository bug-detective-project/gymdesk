import React, { useEffect, useRef, useState } from 'react';
import { Route, Routes, useLocation, useNavigate, useSearchParams } from 'react-router';
import Sidebar from './components/Sidebar';
import TopBar from './components/TopBar';
import BillingPage from './pages/Billing/BillingPage';
import { CheckInPage } from './pages/CheckIn/CheckInPage';
import AddMember from './pages/Members/AddMember';
import { MemberProfile } from './pages/Members/MemberProfile';
import { MembersPage } from './pages/Members/MembersPage';
import PlansPage from './pages/Plans/PlansPage';
import { ReportsPage } from './pages/Reports/ReportsPage';

function NotFound() {
  return (
    <div className="head">
      <div>
        <h1>Not found</h1>
        <p>There is no screen at this address.</p>
      </div>
    </div>
  );
}

// The screens written as classes get what the router knows through these.
function AddMemberRoute() {
  const navigate = useNavigate();
  return <AddMember navigate={navigate} />;
}

function BillingRoute() {
  const [params] = useSearchParams();
  const pay = Number(params.get('pay'));
  return <BillingPage payFor={Number.isInteger(pay) && pay > 0 ? pay : null} />;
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
            <Route path="/" element={<CheckInPage />} />
            <Route path="/members" element={<MembersPage />} />
            <Route path="/members/new" element={<AddMemberRoute />} />
            <Route path="/members/:id" element={<MemberProfile />} />
            <Route path="/plans" element={<PlansPage />} />
            <Route path="/billing" element={<BillingRoute />} />
            <Route path="/reports" element={<ReportsPage />} />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </main>
      </div>
    </div>
  );
}

export default App;
