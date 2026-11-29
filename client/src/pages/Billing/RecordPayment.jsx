import React from 'react';
import { get } from '../../api/api';
import { Dialog } from '../../components/Dialog';
import { Field } from '../../components/Field';
import { Icon } from '../../components/Icon';
import { PriceLines } from '../../components/PriceLines';
import { formatDay, formatMoney } from '../../utils/format';

class RecordPayment extends React.Component {
  constructor(props) {
    super(props);
    this.state = { quote: null, method: 'card', paidOn: props.today || '', saving: false, error: null };
    this.onSubmit = this.onSubmit.bind(this);
  }

  componentDidMount() {
    this.mounted = true;
    get('/api/payments/renewal-quote?memberId=' + this.props.memberId)
      .then((quote) => {
        if (this.mounted) {
          this.setState({ quote: quote });
        }
      })
      .catch((error) => {
        if (this.mounted) {
          this.setState({ error: error.message });
        }
      });
  }

  componentWillUnmount() {
    this.mounted = false;
  }

  onSubmit(event) {
    event.preventDefault();
    if (this.state.saving || !this.state.quote) {
      return;
    }
    this.setState({ saving: true, error: null });
    this.props
      .onRecord({ memberId: this.props.memberId, dueOn: this.state.quote.dueOn || undefined, method: this.state.method, paidOn: this.state.paidOn })
      .then(() => {
        this.props.onClose();
      })
      .catch((error) => {
        if (this.mounted) {
          this.setState({ saving: false, error: error.message });
        }
      });
  }

  render() {
    const { quote, method, paidOn, saving, error } = this.state;
    return (
      <Dialog title="Record payment" onClose={this.props.onClose}>
        {quote && (
          <p>
            <b>{quote.name}</b>
            <br />
            <span className="muted small">
              {quote.plan}
              {quote.dueOn ? ' · due ' + formatDay(quote.dueOn) : ''}
            </span>
          </p>
        )}
        {quote && <PriceLines lines={quote.lines} totalLabel="To pay" totalCents={quote.dueCents} />}
        <form className="form" onSubmit={this.onSubmit} noValidate>
          <Field label="Method" name="method" as="select" value={method} onChange={(event) => this.setState({ method: event.target.value })}>
            <option value="card">Card</option>
            <option value="cash">Cash</option>
            <option value="transfer">Bank transfer</option>
          </Field>
          <Field label="Paid on" name="paidOn" type="date" value={paidOn} max={this.props.today || undefined} onChange={(event) => this.setState({ paidOn: event.target.value })} />
          {quote && quote.paidThrough && (
            <p className="note wide">
              <Icon name="okcircle" />
              Paid through {formatDay(quote.paidThrough)} once this is recorded.
            </p>
          )}
          {quote && quote.packExpiresOn && (
            <p className="note wide">
              <Icon name="okcircle" />
              {quote.visits} more {quote.visits === 1 ? 'visit' : 'visits'}, valid until {formatDay(quote.packExpiresOn)}.
            </p>
          )}
          {error && (
            <p className="note danger wide" role="alert">
              <Icon name="alert" />
              {error}
            </p>
          )}
          <div className="actions wide" style={{ justifyContent: 'flex-end' }}>
            <button type="button" className="btn" onClick={this.props.onClose}>
              Cancel
            </button>
            <button type="submit" className="btn primary" disabled={saving || !quote}>
              <Icon name="check" />
              Record {quote ? formatMoney(quote.dueCents) : 'payment'}
            </button>
          </div>
        </form>
      </Dialog>
    );
  }
}

export default RecordPayment;
