import React from 'react';
import { connect } from 'react-redux';
import { Link } from 'react-router';
import { get, getList, post } from '../../api/api';
import { Field } from '../../components/Field';
import { Icon } from '../../components/Icon';
import { PriceLines } from '../../components/PriceLines';
import { fetchMembers } from '../../redux/actions/memberActions';
import { formatDay, formatMoney } from '../../utils/format';
import { maskPhone } from '../../utils/text';

function planLabel(plan) {
  if (plan.kind === 'annual') {
    return plan.name + ' · ' + formatMoney(plan.annualCents) + ' a year';
  }
  if (plan.kind === 'pack') {
    return plan.name + ' · ' + formatMoney(plan.priceCents);
  }
  return plan.name + ' · ' + formatMoney(plan.priceCents) + ' a month';
}

class AddMember extends React.Component {
  constructor(props) {
    super(props);
    this.state = {
      firstName: '',
      lastName: '',
      email: '',
      phone: '',
      birthday: '',
      homeLocationId: props.locationId === 'all' ? 1 : props.locationId,
      planId: null,
      method: 'card',
      locations: [],
      plans: [],
      quote: null,
      fields: {},
      error: null,
      saving: false,
    };
    this.onChange = this.onChange.bind(this);
    this.onPlan = this.onPlan.bind(this);
    this.onSubmit = this.onSubmit.bind(this);
  }

  componentDidMount() {
    this.mounted = true;
    getList('/api/locations', 'locations').then((locations) => {
      if (this.mounted) {
        this.setState({ locations: locations });
      }
    });
    getList('/api/plans', 'plans').then((plans) => {
      if (this.mounted && plans.length > 0) {
        this.setState({ plans: plans, planId: plans[0].id });
        this.loadQuote(plans[0].id);
      }
    });
  }

  componentWillUnmount() {
    this.mounted = false;
  }

  // Asks for the first payment of a plan. The answer of a plan the desk already moved away from is dropped.
  loadQuote(planId) {
    this.quotedPlan = planId;
    get('/api/members/quote?planId=' + planId)
      .then((quote) => {
        if (this.mounted && this.quotedPlan === planId) {
          this.setState({ quote: quote });
        }
      })
      .catch((error) => {
        if (this.mounted && this.quotedPlan === planId) {
          this.setState({ error: error.message });
        }
      });
  }

  onChange(event) {
    this.setState({ [event.target.name]: event.target.value });
  }

  onPlan(event) {
    const planId = Number(event.target.value);
    this.setState({ planId: planId, quote: null });
    this.loadQuote(planId);
  }

  onSubmit(event) {
    event.preventDefault();
    const state = this.state;
    this.setState({ saving: true, fields: {}, error: null });
    post('/api/members', {
      firstName: state.firstName,
      lastName: state.lastName,
      email: state.email,
      phone: state.phone,
      birthday: state.birthday,
      homeLocationId: Number(state.homeLocationId),
      planId: state.planId,
      method: state.method,
    })
      .then((answer) => {
        this.props.fetchMembers();
        this.props.navigate('/members/' + answer.member.id);
      })
      .catch((error) => {
        if (this.mounted) {
          const fields = error.fields || {};
          this.setState({ saving: false, fields: fields, error: Object.keys(fields).length ? null : error.message });
        }
      });
  }

  render() {
    const state = this.state;
    const quote = state.quote;
    return (
      <>
        <p className="small muted">
          <Link to="/members">Members</Link> / Add member
        </p>
        <div className="head">
          <div>
            <h1>Add member</h1>
            <p>The key tag is printed at the desk once the first payment is recorded.</p>
          </div>
        </div>

        <div className="cols">
          <section className="card">
            <header>
              <h2>Who is joining</h2>
            </header>
            <form className="body form" onSubmit={this.onSubmit} noValidate>
              <Field label="First name" name="firstName" value={state.firstName} onChange={this.onChange} error={state.fields.firstName} />
              <Field label="Last name" name="lastName" value={state.lastName} onChange={this.onChange} error={state.fields.lastName} />
              <Field label="Email" name="email" type="email" value={state.email} onChange={this.onChange} error={state.fields.email} />
              <Field
                label="Phone"
                name="phone"
                type="tel"
                inputMode="tel"
                placeholder="(303) 555-0100"
                value={state.phone}
                onChange={(event) => this.setState({ phone: maskPhone(event.target.value) })}
                error={state.fields.phone}
              />
              <Field label="Birthday" name="birthday" type="date" value={state.birthday} onChange={this.onChange} error={state.fields.birthday} />
              <Field label="Home location" name="homeLocationId" as="select" value={String(state.homeLocationId)} onChange={this.onChange} error={state.fields.homeLocationId}>
                {state.locations.map(function (location) {
                  return (
                    <option key={location.id} value={location.id}>
                      {location.name}
                    </option>
                  );
                })}
              </Field>
              <Field label="Plan" name="planId" as="select" value={state.planId === null ? '' : String(state.planId)} onChange={this.onPlan} error={state.fields.planId} hint="Every plan works in the three locations.">
                {state.plans.map(function (plan) {
                  return (
                    <option key={plan.id} value={plan.id}>
                      {planLabel(plan)}
                    </option>
                  );
                })}
              </Field>
              <Field label="Paid with" name="method" as="select" value={state.method} onChange={this.onChange}>
                <option value="card">Card</option>
                <option value="cash">Cash</option>
                <option value="transfer">Bank transfer</option>
              </Field>
              {state.error && (
                <p className="note danger wide" role="alert">
                  <Icon name="alert" />
                  {state.error}
                </p>
              )}
              <div className="wide actions">
                <button type="submit" className="btn primary" disabled={state.saving || state.planId === null}>
                  <Icon name="userplus" />
                  Add member
                </button>
                <Link className="btn" to="/members">
                  Cancel
                </Link>
              </div>
            </form>
          </section>

          <section className="card">
            <header>
              <h2>First payment</h2>
            </header>
            <div className="body">
              {quote ? (
                <PriceLines lines={quote.lines} totalLabel="Due today" totalCents={quote.dueCents}>
                  {quote.paidThrough && (
                    <>
                      <dt>Paid through</dt>
                      <dd className="num">{formatDay(quote.paidThrough)}</dd>
                    </>
                  )}
                  {quote.packExpiresOn && (
                    <>
                      <dt>Valid until</dt>
                      <dd className="num">{formatDay(quote.packExpiresOn)}</dd>
                    </>
                  )}
                </PriceLines>
              ) : (
                <p className="muted">Choose a plan to see what is due today.</p>
              )}
            </div>
          </section>
        </div>
      </>
    );
  }
}

function mapStateToProps(state) {
  return { locationId: state.location.id };
}

export default connect(mapStateToProps, { fetchMembers })(AddMember);
