import { render, screen } from '@testing-library/react';
import App from './App';

test('menampilkan halaman login saat aplikasi dibuka', () => {
  render(<App />);
  expect(screen.getByRole('heading', { name: /login game/i })).toBeInTheDocument();
});
