import React from 'react';
import { connect } from 'react-redux';
import { Link } from 'react-router';
import { fetchMembers } from '../../redux/actions/memberActions';
import { formatDay } from '../../utils/format';

const STATUS_TEXT = {
  active: 'Active',
  grace: 'In grace',
  overdue: 'Overdue',
  frozen: 'Frozen',
  canceled: 'Canceled',
  no_visits: 'No visits left',
};

function searchText(member) {
  return (member.firstName + ' ' + member.lastName + ' ' + member.email + ' ' + member.keyTag).toLowerCase();
}

class MemberList extends React.Component {
  constructor(props) {
    super(props);
    this.state = { search: '' };
    this.onSearch = this.onSearch.bind(this);
  }

  componentDidMount() {
    if (!this.props.loaded) {
      this.props.fetchMembers();
    }
  }

  onSearch(event) {
    this.setState({ search: event.target.value });
  }

  render() {
    const search = this.state.search.trim().toLowerCase();
    const members = this.props.ids
      .map((id) => this.props.list[id])
      .filter(function (member) {
        return search === '' || searchText(member).indexOf(search) !== -1;
      });
    return (
      <div className="member-list">
        <div className="member-list__head">
          <h1>Members</h1>
          <input className="member-list__search" type="search" placeholder="Name, email or key tag" value={this.state.search} onChange={this.onSearch} />
          <Link className="member-list__add" to="/members/new">
            Add member
          </Link>
        </div>
        <table className="member-list__table">
          <thead>
            <tr>
              <th>Member</th>
              <th>Key tag</th>
              <th>Plan</th>
              <th>Status</th>
              <th>Next due</th>
            </tr>
          </thead>
          <tbody>
            {members.map(function (member) {
              return (
                <tr className="member-list__row" key={member.id}>
                  <td>
                    <Link to={'/members/' + member.id}>
                      {member.firstName} {member.lastName}
                    </Link>
                  </td>
                  <td>{member.keyTag}</td>
                  <td>{member.plan.name}</td>
                  <td>{STATUS_TEXT[member.status]}</td>
                  <td>{member.dueOn ? formatDay(member.dueOn) : 'No dues'}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
        <p className="member-list__count">{members.length} members</p>
      </div>
    );
  }
}

function mapStateToProps(state) {
  return {
    list: state.members.list,
    ids: state.members.ids,
    loaded: state.members.loaded,
  };
}

export default connect(mapStateToProps, { fetchMembers })(MemberList);
