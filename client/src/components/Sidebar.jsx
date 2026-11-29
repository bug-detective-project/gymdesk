import React from 'react';
import { NavLink } from 'react-router';
import { Icon } from './Icon';

const SECTIONS = [
  { to: '/', icon: 'scan', label: 'Check-in', end: true },
  { to: '/members', icon: 'users', label: 'Members' },
  { to: '/plans', icon: 'layers', label: 'Plans' },
  { to: '/billing', icon: 'card', label: 'Billing' },
  { to: '/reports', icon: 'chart', label: 'Reports' },
];

class Sidebar extends React.Component {
  render() {
    const { open, onNavigate, onClose } = this.props;
    return (
      <>
        <aside className={open ? 'sidebar sidebar--open' : 'sidebar'} id="sidebar">
          <NavLink className="sidebar__logo" to="/" onClick={onNavigate}>
            <span className="sidebar__mark">
              <Icon name="dumbbell" />
            </span>
            <span>
              GymDesk
              <small>Tallgrass Fitness</small>
            </span>
          </NavLink>
          <nav className="sidebar__nav" aria-label="Sections">
            {SECTIONS.map(function (section) {
              return (
                <NavLink key={section.to} className="sidebar__link" to={section.to} end={section.end} onClick={onNavigate}>
                  <Icon name={section.icon} />
                  {section.label}
                </NavLink>
              );
            })}
          </nav>
          <div className="sidebar__foot">
            <b>Front desk</b>
            Nadia Brooks
          </div>
        </aside>
        <div className="sidebar__scrim" onClick={onClose} />
      </>
    );
  }
}

export default Sidebar;
