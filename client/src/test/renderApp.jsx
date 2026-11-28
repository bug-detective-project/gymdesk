import { render } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import App from '../App';

/** The whole app at a path, as the browser would show it. */
export function renderApp(path = '/') {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <App />
    </MemoryRouter>,
  );
}
