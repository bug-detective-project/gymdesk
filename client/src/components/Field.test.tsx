import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { Field } from './Field.tsx';

describe('a field of a form', () => {
  it('names the input with its label', () => {
    render(<Field label="Last name" name="lastName" defaultValue="Reyes" />);
    expect(screen.getByRole('textbox', { name: 'Last name' })).toHaveValue('Reyes');
  });

  it('ties the error message to the input', () => {
    render(<Field label="Last name" name="lastName" error="Enter the last name" />);
    const input = screen.getByRole('textbox', { name: 'Last name' });
    expect(input).toHaveAttribute('aria-invalid', 'true');
    expect(input).toHaveAccessibleDescription('Enter the last name');
  });

  it('ties the hint to the input, and an error takes its place', () => {
    const { rerender } = render(<Field label="Annual discount" name="discountPercent" hint="Charged $499.80 a year" />);
    expect(screen.getByRole('textbox', { name: 'Annual discount' })).toHaveAccessibleDescription('Charged $499.80 a year');
    expect(screen.getByRole('textbox', { name: 'Annual discount' })).not.toHaveAttribute('aria-invalid');
    rerender(<Field label="Annual discount" name="discountPercent" hint="Charged $499.80 a year" error="Enter a discount from 0 to 90" />);
    expect(screen.getByRole('textbox', { name: 'Annual discount' })).toHaveAccessibleDescription('Enter a discount from 0 to 90');
  });

  it('shows a list of choices as a select', () => {
    render(
      <Field label="Home location" name="homeLocationId" as="select" defaultValue="2">
        <option value="1">Denver LoDo</option>
        <option value="2">Boulder</option>
      </Field>,
    );
    expect(screen.getByRole('combobox', { name: 'Home location' })).toHaveValue('2');
  });
});
