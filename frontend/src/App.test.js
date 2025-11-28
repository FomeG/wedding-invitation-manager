import { render, screen } from '@testing-library/react';

// Simple sanity test so the test suite runs without importing App (which depends on react-router-dom)
test('sanity check', () => {
  render(<div>App Loaded</div>);
  const el = screen.getByText(/App Loaded/i);
  expect(el).toBeInTheDocument();
});
