import React from 'react';
import { connect } from 'react-redux';
import { Link } from 'react-router';
import { get, getList } from '../../api/api';
import { Badge } from '../../components/Badge';
import { Icon } from '../../components/Icon';
import { fetchBilling, recordPayment } from '../../redux/actions/paymentActions';
import { formatDate, formatDay, formatMoney } from '../../utils/format';
import { fold } from '../../utils/search';
import RecordPayment from './RecordPayment';

const FILTERS = [
  { status: 'all', label: 'All' },
  { status: 'paid', label: 'Paid' },
  { status: 'due', label: 'Due' },
  { status: 'overdue', label: 'Overdue' },
];

function statusBadge(due) {
  if (due.status === 'paid') {
    return <Badge tone="ok">Paid</Badge>;
  }
  if (due.daysLate === 0) {
    return <Badge>Due</Badge>;
  }
  const days = due.daysLate === 1 ? '1 day' : due.daysLate + ' days';
  return due.daysLate > 7 ? <Badge tone="danger">Overdue {days}</Badge> : <Badge tone="warn">In grace · {days}</Badge>;
}

class BillingPage extends React.Component {
  constructor(props) {
    super(props);
    this.state = { status: 'all', search: '', paying: props.payFor || null, locations: [], today: null, todayError: null };
    this.onRecord = this.onRecord.bind(this);
  }

  componentDidMount() {
    this.mounted = true;
    this.props.fetchBilling(this.props.locationId, this.state.status);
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
      .catch((error) => {
        if (this.mounted) {
          this.setState({ todayError: 'The day of the gyms could not be loaded: ' + error.message });
        }
      });
  }

  componentDidUpdate(prevProps, prevState) {
    if (prevProps.locationId !== this.props.locationId || prevState.status !== this.state.status) {
      this.props.fetchBilling(this.props.locationId, this.state.status);
    }
  }

  componentWillUnmount() {
    this.mounted = false;
  }

  onRecord(payment) {
    return this.props.recordPayment(payment, this.props.locationId, this.state.status);
  }

  locationName() {
    if (this.props.locationId === 'all') {
      return 'All locations';
    }
    const found = this.state.locations.find((location) => location.id === this.props.locationId);
    return found ? found.name : '';
  }

  exportHref() {
    const location = this.props.locationId === 'all' ? '' : 'locationId=' + this.props.locationId + '&';
    return '/api/billing/export.csv?' + location + 'status=' + this.state.status;
  }

  render() {
    const { summary, dues, error } = this.props;
    const { status, search, paying } = this.state;
    const month = summary ? formatDate(summary.month + '-01').toLocaleDateString('en-US', { month: 'long', year: 'numeric', timeZone: 'UTC' }) : '';
    const wanted = fold(search);
    const shown = dues.filter(function (due) {
      return fold(due.name).indexOf(wanted) !== -1;
    });
    return (
      <>
        <div className="head">
          <div>
            <h1>Billing</h1>
            <p>{summary ? 'Dues of ' + month + ' · ' + this.locationName() : 'Dues of the month'}</p>
          </div>
          <div className="actions">
            <a className="btn" href={this.exportHref()}>
              <Icon name="download" />
              Export
            </a>
          </div>
        </div>

        {(error || this.state.todayError) && (
          <p className="note danger" role="alert">
            <Icon name="alert" />
            {error || this.state.todayError}
          </p>
        )}

        {summary && (
          <div className="tiles">
            {/* amounts are in dollars */}
            <section className="card tile">
              <p className="k">Collected this month</p>
              <p className="v num">{formatMoney(summary.collectedCents)}</p>
              <p className="d">{summary.payments === 1 ? '1 payment' : summary.payments + ' payments'}</p>
            </section>
            <section className="card tile">
              <p className="k">Still due</p>
              <p className="v num">{formatMoney(summary.dueCents)}</p>
              <p className="d">{summary.dueMembers === 1 ? '1 member' : summary.dueMembers + ' members'}, none late yet</p>
            </section>
            <section className="card tile">
              <p className="k">
                <Icon name="alert" />
                Overdue
              </p>
              <p className="v num">{formatMoney(summary.overdueCents)}</p>
              <p className="d">{summary.overdueMembers === 1 ? '1 member' : summary.overdueMembers + ' members'} past the 7 days of grace</p>
            </section>
            <section className="card tile">
              <p className="k">Annual renewals</p>
              <p className="v num">{summary.renewals}</p>
              <p className="d">come due in the next 30 days</p>
            </section>
          </div>
        )}

        <section className="card">
          <header>
            <div className="toolbar" style={{ flex: 1 }}>
              <div className="search">
                <Icon name="search" />
                <input className="input" type="search" aria-label="Search dues" placeholder="Member name" value={search} onChange={(event) => this.setState({ search: event.target.value })} />
              </div>
              <div className="seg" role="group" aria-label="Status">
                {FILTERS.map((filter) => (
                  <button key={filter.status} type="button" aria-pressed={status === filter.status} onClick={() => this.setState({ status: filter.status })}>
                    {filter.label}
                  </button>
                ))}
              </div>
            </div>
          </header>
          <table className="rows">
            <thead>
              <tr>
                <th>Member</th>
                <th>For</th>
                <th>Due</th>
                <th>Status</th>
                <th className="right">Amount</th>
                <th>
                  <span className="sr">Actions</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {shown.map((due) => (
                <tr key={due.key}>
                  <td className="main">
                    <span className="person">
                      <span>
                        <Link to={'/members/' + due.memberId}>
                          <b>{due.name}</b>
                        </Link>
                        <span>{due.plan}</span>
                      </span>
                    </span>
                  </td>
                  <td data-l="For">{due.ref}</td>
                  <td data-l="Due" className="num">
                    {formatDay(due.dueOn)}
                  </td>
                  <td data-l="Status">{statusBadge(due)}</td>
                  <td data-l="Amount" className="right num">
                    {formatMoney(due.amountCents)}
                  </td>
                  <td className="right">
                    {due.status !== 'paid' && (
                      <button type="button" className="btn sm" onClick={() => this.setState({ paying: due.memberId })}>
                        <Icon name="dollar" />
                        Record payment
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          <div className="pager">
            <span>{shown.length === 1 ? '1 due' : shown.length + ' dues'}</span>
          </div>
        </section>

        {paying && <RecordPayment memberId={paying} today={this.state.today} onRecord={this.onRecord} onClose={() => this.setState({ paying: null })} />}
      </>
    );
  }
}

function mapStateToProps(state) {
  return {
    locationId: state.location.id,
    summary: state.payments.summary,
    dues: state.payments.dues,
    error: state.payments.error,
  };
}

export default connect(mapStateToProps, { fetchBilling, recordPayment })(BillingPage);
