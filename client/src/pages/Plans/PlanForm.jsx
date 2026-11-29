import React from 'react';
import { Dialog } from '../../components/Dialog';
import { Field } from '../../components/Field';
import { Icon } from '../../components/Icon';
import { formatMoney } from '../../utils/format';

/** The price as the desk sees it while typing: "$1,234.50", or nothing. */
function masked(cents) {
  return cents === null ? '' : formatMoney(cents);
}

/** Only the digits count, and they fill the price from the cents up: 4, 9, 0, 0 is $49.00. */
function unmasked(text) {
  const digits = String(text).replace(/\D/g, '').replace(/^0+/, '').slice(0, 9);
  return digits === '' ? null : Number(digits);
}

class PlanForm extends React.Component {
  constructor(props) {
    super(props);
    const plan = props.plan;
    this.state = {
      name: plan ? plan.name : '',
      kind: plan ? plan.kind : 'monthly',
      priceCents: plan ? plan.priceCents : null,
      discount: plan && plan.kind === 'annual' ? String(plan.discountPercent) : '15',
      visits: plan && plan.visits ? String(plan.visits) : '',
      validMonths: plan && plan.validMonths ? String(plan.validMonths) : '',
      description: plan ? plan.description : '',
      fields: {},
      error: null,
      saving: false,
    };
    this.onChange = this.onChange.bind(this);
    this.onSubmit = this.onSubmit.bind(this);
    this.onPrice = this.onPrice.bind(this);
  }

  onChange(event) {
    this.setState({ [event.target.name]: event.target.value });
  }

  onPrice(event) {
    this.setState({ priceCents: unmasked(event.target.value) });
  }

  onSubmit(event) {
    event.preventDefault();
    const state = this.state;
    const input = {
      name: state.name,
      kind: state.kind,
      priceCents: state.priceCents === null ? 0 : state.priceCents,
      description: state.description,
    };
    if (this.props.plan) {
      input.id = this.props.plan.id;
    }
    if (state.kind === 'annual') {
      input.discountPercent = Number(state.discount);
    }
    if (state.kind === 'pack') {
      input.visits = state.visits === '' ? null : Number(state.visits);
      input.validMonths = state.validMonths === '' ? null : Number(state.validMonths);
    }
    this.setState({ saving: true, fields: {}, error: null });
    this.props.onSave(input).then((refusal) => {
      if (refusal) {
        this.setState({ saving: false, fields: refusal.fields || {}, error: Object.keys(refusal.fields || {}).length ? null : refusal.message });
      }
    });
  }

  render() {
    const state = this.state;
    const annual = state.kind === 'annual';
    const pack = state.kind === 'pack';
    const plan = this.props.plan;
    // The yearly price is the server's: it shows while the two numbers it came from are untouched.
    const untouched = plan && plan.kind === 'annual' && state.priceCents === plan.priceCents && Number(state.discount) === plan.discountPercent;
    const yearlyHint = untouched ? 'Charged ' + formatMoney(plan.annualCents) + ' a year' : 'The yearly price is worked out when the plan is saved';
    return (
      <Dialog title={this.props.plan ? 'Edit plan' : 'New plan'} onClose={this.props.onClose}>
        <form className="form" onSubmit={this.onSubmit} noValidate>
          <Field label="Name" name="name" wide value={state.name} onChange={this.onChange} error={state.fields.name} />
          <Field
            label="Kind"
            name="kind"
            as="select"
            value={state.kind}
            onChange={this.onChange}
            error={state.fields.kind}
            disabled={Boolean(this.props.plan && this.props.plan.members > 0)}
            hint={this.props.plan && this.props.plan.members > 0 ? 'A plan that has members keeps its kind' : undefined}
          >
            <option value="monthly">Monthly</option>
            <option value="annual">Annual</option>
            <option value="pack">Visit pack</option>
          </Field>
          <Field
            label={annual ? 'Monthly price' : 'Price'}
            name="price"
            inputMode="numeric"
            placeholder="$0.00"
            value={masked(state.priceCents)}
            onChange={this.onPrice}
            error={state.fields.priceCents}
          />
          {annual && (
            <Field
              label="Annual discount (%)"
              name="discount"
              inputMode="numeric"
              value={state.discount}
              onChange={this.onChange}
              error={state.fields.discountPercent}
              hint={yearlyHint}
            />
          )}
          {pack && (
            <Field label="Visits in the pack" name="visits" inputMode="numeric" value={state.visits} onChange={this.onChange} error={state.fields.visits} />
          )}
          {pack && (
            <Field
              label="Valid for (months)"
              name="validMonths"
              inputMode="numeric"
              value={state.validMonths}
              onChange={this.onChange}
              error={state.fields.validMonths}
              hint="Leave empty for a pass that is valid on the day it is sold"
            />
          )}
          <Field label="Description" name="description" wide value={state.description} onChange={this.onChange} error={state.fields.description} />
          {state.error && (
            <p className="note danger wide" role="alert">
              <Icon name="alert" />
              {state.error}
            </p>
          )}
          <div className="actions wide" style={{ justifyContent: 'flex-end' }}>
            <button type="button" className="btn" onClick={this.props.onClose}>
              Cancel
            </button>
            <button type="submit" className="btn primary" disabled={state.saving}>
              <Icon name="check" />
              Save plan
            </button>
          </div>
        </form>
      </Dialog>
    );
  }
}

export default PlanForm;
