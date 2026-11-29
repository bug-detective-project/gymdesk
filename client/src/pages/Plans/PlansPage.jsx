import React from 'react';
import { connect } from 'react-redux';
import { Badge } from '../../components/Badge';
import { ConfirmDialog } from '../../components/ConfirmDialog';
import { Icon } from '../../components/Icon';
import { archivePlan, loadPlans, restorePlan, savePlan } from '../../redux/actions/planActions';
import { selectArchivedPlans, selectPlansError, selectPlansOnSale, selectPlansStatus } from '../../redux/selectors/plans';
import { formatMoney } from '../../utils/format';
import PlanForm from './PlanForm';

const KIND_LABEL = { monthly: 'Monthly', annual: 'Annual', pack: 'Visit pack' };

function price(plan) {
  if (plan.kind === 'annual') {
    return { amount: formatMoney(plan.annualCents), unit: 'a year' };
  }
  if (plan.kind === 'pack') {
    return { amount: formatMoney(plan.priceCents), unit: 'for ' + plan.visits + (plan.visits === 1 ? ' visit' : ' visits') };
  }
  return { amount: formatMoney(plan.priceCents), unit: 'a month' };
}

function PlanCard(props) {
  const plan = props.plan;
  const cost = price(plan);
  return (
    <article className={plan.archived ? 'card plan off' : 'card plan'}>
      <div className="row">
        <h2>{plan.name}</h2>
        {plan.archived ? <Badge>Archived</Badge> : <Badge tone={plan.kind === 'pack' ? 'info' : 'brand'}>{KIND_LABEL[plan.kind]}</Badge>}
      </div>
      <p className="price num">
        <span>{cost.amount}</span> <small>{cost.unit}</small>
      </p>
      <p className="muted">
        {plan.description}
        {plan.kind === 'annual' && (
          <>
            {' '}
            <b>{plan.discountPercent}% off</b> twelve months at {formatMoney(plan.priceCents)}.
          </>
        )}
      </p>
      <div className="row">
        <span className="small muted">
          <b className="num">{plan.members}</b> {plan.members === 1 ? 'member' : 'members'}
        </span>
        {plan.archived ? (
          <span className="actions">
            <button type="button" className="btn sm" onClick={props.onRestore}>
              Restore
            </button>
          </span>
        ) : (
          <span className="actions">
            <button type="button" className="btn sm" onClick={props.onEdit}>
              <Icon name="pencil" />
              Edit
            </button>
            <button type="button" className="btn sm ghost" aria-label={'Archive ' + plan.name} onClick={props.onArchive}>
              <Icon name="archive" />
            </button>
          </span>
        )}
      </div>
    </article>
  );
}

class PlansPage extends React.Component {
  constructor(props) {
    super(props);
    // editing: a plan, 'new' or null; archiving: the plan the desk was asked about, or null
    this.state = { editing: null, archiving: null, archiveError: null };
    this.onSave = this.onSave.bind(this);
    this.onArchive = this.onArchive.bind(this);
  }

  componentDidMount() {
    this.props.loadPlans();
  }

  // Resolves with nothing when the plan was saved, or with what the server refused. A refused
  // save resolves to an action with `error` set and the refusal as its `payload`.
  onSave(input) {
    return this.props.savePlan(input).then((action) => {
      if (action.error) {
        return action.payload || { message: 'The plan could not be saved', fields: {} };
      }
      this.setState({ editing: null });
      return null;
    });
  }

  onArchive() {
    const plan = this.state.archiving;
    this.setState({ archiveError: null });
    this.props.archivePlan(plan.id).then((action) => {
      if (action.error) {
        this.setState({ archiveError: (action.payload && action.payload.message) || 'The plan could not be archived' });
        return;
      }
      this.setState({ archiving: null });
    });
  }

  render() {
    const { onSale, archived, status, error } = this.props;
    const { editing, archiving, archiveError } = this.state;
    return (
      <>
        <div className="head">
          <div>
            <h1>Plans</h1>
            <p>What Tallgrass sells at the desk. A change of price applies from the next payment of each member.</p>
          </div>
          <div className="actions">
            <button type="button" className="btn primary" onClick={() => this.setState({ editing: 'new' })}>
              <Icon name="plus" />
              New plan
            </button>
          </div>
        </div>

        {status === 'failed' && (
          <p className="note danger" role="alert">
            <Icon name="alert" />
            {error}
          </p>
        )}

        <div className="plans">
          {onSale.concat(archived).map((plan) => (
            <PlanCard
              key={plan.id}
              plan={plan}
              onEdit={() => this.setState({ editing: plan })}
              onArchive={() => this.setState({ archiving: plan })}
              onRestore={() => this.props.restorePlan(plan.id)}
            />
          ))}
        </div>

        {editing && <PlanForm plan={editing === 'new' ? null : editing} onSave={this.onSave} onClose={() => this.setState({ editing: null })} />}

        {archiving && (
          <ConfirmDialog
            title="Archive the plan?"
            confirm="Archive plan"
            cancel="Keep selling it"
            icon="archive"
            onConfirm={this.onArchive}
            onClose={() => this.setState({ archiving: null, archiveError: null })}
          >
            <p>
              An archived plan cannot be sold any more. The <b>{archiving.members === 1 ? '1 member' : archiving.members + ' members'}</b> who have {archiving.name} keep it until they change plans,
              and it can be restored later.
            </p>
            {archiveError && (
              <p className="note danger" role="alert">
                <Icon name="alert" />
                {archiveError}
              </p>
            )}
          </ConfirmDialog>
        )}
      </>
    );
  }
}

function mapStateToProps(state) {
  return {
    onSale: selectPlansOnSale(state),
    archived: selectArchivedPlans(state),
    status: selectPlansStatus(state),
    error: selectPlansError(state),
  };
}

export default connect(mapStateToProps, { loadPlans, savePlan, archivePlan, restorePlan })(PlansPage);
