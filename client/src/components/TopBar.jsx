import React from 'react';
import { connect } from 'react-redux';
import { get, getList } from '../api/api';
import { locationChosen } from '../store/locationSlice';
import { formatLongDay } from '../utils/format';
import { Icon } from './Icon';

class TopBar extends React.Component {
  constructor(props) {
    super(props);
    this.state = { locations: [], today: null, todayFailed: false };
    this.onLocation = this.onLocation.bind(this);
  }

  componentDidMount() {
    this.mounted = true;
    getList('/api/locations', 'locations').then((locations) => {
      if (this.mounted) {
        this.setState({ locations: locations });
      }
    });
    get('/api/today')
      .then((answer) => {
        if (this.mounted) {
          this.setState({ today: answer.today });
        }
      })
      .catch(() => {
        if (this.mounted) {
          this.setState({ todayFailed: true });
        }
      });
  }

  componentWillUnmount() {
    this.mounted = false;
  }

  onLocation(event) {
    const value = event.target.value;
    this.props.locationChosen(value === 'all' ? 'all' : Number(value));
  }

  render() {
    const { locationId, menuOpen, onMenu, menuRef } = this.props;
    return (
      <header className="topbar">
        <button type="button" className="btn ghost topbar__menu" aria-label="Menu" aria-expanded={menuOpen} aria-controls="sidebar" onClick={onMenu} ref={menuRef}>
          <Icon name="menu" />
        </button>
        <label className="pick">
          <Icon name="pin" />
          <span className="sr">Location</span>
          <select aria-label="Location" value={String(locationId)} onChange={this.onLocation}>
            {this.state.locations.map(function (location) {
              return (
                <option key={location.id} value={location.id}>
                  {location.name}
                </option>
              );
            })}
            <option value="all">All locations</option>
          </select>
        </label>
        <span className="topbar__spacer" />
        {this.state.today && <span className="topbar__today">{formatLongDay(this.state.today)}</span>}
        {this.state.todayFailed && <span className="topbar__today">Day unavailable</span>}
        <span className="topbar__who">
          <span className="avatar" aria-hidden="true">
            NB
          </span>
          <span>Nadia Brooks</span>
        </span>
      </header>
    );
  }
}

function mapStateToProps(state) {
  return { locationId: state.location.id };
}

export default connect(mapStateToProps, { locationChosen })(TopBar);
