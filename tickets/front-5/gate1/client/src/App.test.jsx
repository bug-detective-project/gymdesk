import { screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { renderApp } from './test/renderApp';

describe('the app', () => {
  it('shows the product and the chain in the sidebar', async () => {
    await renderApp('/');
    const sidebar = screen.getByRole('complementary');
    expect(sidebar).toHaveTextContent('GymDesk');
    expect(sidebar).toHaveTextContent('Tallgrass Fitness');
  });
});
