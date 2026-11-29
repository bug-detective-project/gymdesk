import { describe, expect, it } from 'vitest';
import { PLANS, mockApi, refusal } from '../test/mockApi.ts';
import { createAppStore } from './index.ts';
import { archivePlan, loadPlans, restorePlan, savePlan, selectArchivedPlans, selectPlansOnSale } from './plansSlice.ts';

describe('the plans module of the store, as a Redux Toolkit slice', () => {
  const loaded = async (routes = {}) => {
    mockApi({ 'GET /api/plans': { plans: PLANS }, ...routes });
    const store = createAppStore();
    await store.dispatch(loadPlans());
    return store;
  };

  it('loads the plans', async () => {
    const store = await loaded();
    expect(store.getState().plans).toMatchObject({ status: 'ready', error: null });
    expect(selectPlansOnSale(store.getState()).map((plan) => plan.name)).toEqual(['Monthly Unlimited', 'Annual Unlimited', 'Student Monthly', '10-Visit Pack', 'Day Pass']);
    expect(selectArchivedPlans(store.getState()).map((plan) => plan.name)).toEqual(['Founders Monthly', 'Founders Annual']);
  });

  it('records why the plans could not be loaded', async () => {
    mockApi({ 'GET /api/plans': () => refusal(500, 'Something went wrong on the server') });
    const store = createAppStore();
    await store.dispatch(loadPlans());
    expect(store.getState().plans).toMatchObject({ status: 'failed', error: 'Something went wrong on the server', items: [] });
  });

  it('a saved plan replaces the one with its id', async () => {
    const dearer = { ...PLANS[0], priceCents: 5200 };
    const store = await loaded({ 'PUT /api/plans/1': { plan: dearer } });
    await store.dispatch(savePlan({ id: 1, name: 'Monthly Unlimited', kind: 'monthly', priceCents: 5200, description: 'Unlimited visits, charged once a month.' }));
    expect(selectPlansOnSale(store.getState())[0]).toEqual(dearer);
    expect(store.getState().plans.items).toHaveLength(PLANS.length);
  });

  it('a new plan joins the ones on sale', async () => {
    const weekend = { ...PLANS[0], id: 10, name: 'Weekend Monthly', priceCents: 2900, members: 0 };
    const store = await loaded({ 'POST /api/plans': () => new Response(JSON.stringify({ plan: weekend }), { status: 201 }) });
    await store.dispatch(savePlan({ name: 'Weekend Monthly', kind: 'monthly', priceCents: 2900, description: 'Saturdays and Sundays only.' }));
    expect(selectPlansOnSale(store.getState()).at(-1)).toEqual(weekend);
  });

  it('archiving moves a plan to the archived list, and restoring brings it back', async () => {
    const store = await loaded({
      'POST /api/plans/2/archive': { plan: { ...PLANS[1], archived: true } },
      'POST /api/plans/2/restore': { plan: PLANS[1] },
    });
    await store.dispatch(archivePlan(2));
    expect(selectPlansOnSale(store.getState()).map((plan) => plan.id)).toEqual([1, 3, 4, 5]);
    expect(selectArchivedPlans(store.getState()).map((plan) => plan.id)).toContain(2);
    await store.dispatch(restorePlan(2));
    expect(selectPlansOnSale(store.getState()).map((plan) => plan.id)).toEqual([1, 2, 3, 4, 5]);
  });

  it('a failed save keeps the plans and gives the fields the server refused', async () => {
    const store = await loaded({ 'PUT /api/plans/1': () => refusal(422, 'Check the highlighted fields', { fields: { description: 'Enter a description: it is what the desk reads to the member' } }) });
    const result = await store.dispatch(savePlan({ id: 1, name: 'Monthly Unlimited', kind: 'monthly', priceCents: 4900, description: '' }));
    expect(result.payload).toEqual({ message: 'Check the highlighted fields', fields: { description: 'Enter a description: it is what the desk reads to the member' } });
    expect(store.getState().plans.items).toEqual(PLANS);
  });
});
