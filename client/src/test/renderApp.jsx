import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Provider } from 'react-redux';
import { MemoryRouter, useLocation } from 'react-router';
import App from '../App';
import { createAppStore } from '../store';
import { LOCATIONS, TODAY, mockApi } from './mockApi';

/** Shows where the app is, so a test can tell a navigation happened. */
function Location() {
  const location = useLocation();
  return <span data-testid="location">{`${location.pathname}${location.search}`}</span>;
}

/**
 * Renders the whole app at an address, over a mocked API, and waits for the top bar to know the
 * locations. `routes` adds routes of the API to the two every screen uses; `location` is the gym
 * the desk has chosen.
 */
export async function renderApp(path = '/', options = {}) {
  const api = mockApi({
    'GET /api/today': { today: TODAY, timeZone: 'America/Denver' },
    'GET /api/locations': { locations: LOCATIONS },
    ...options.routes,
  });
  const store = createAppStore(options.location === undefined ? {} : { location: { id: options.location } });
  const view = render(
    <Provider store={store}>
      <MemoryRouter initialEntries={[path]}>
        <App />
        <Location />
      </MemoryRouter>
    </Provider>,
  );
  await within(await screen.findByRole('combobox', { name: 'Location' })).findByRole('option', { name: 'Denver LoDo' });
  return { ...view, store, api, user: userEvent.setup() };
}
