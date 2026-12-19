import { render, screen } from '@testing-library/react';
import { Provider } from 'react-redux';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { createStore } from '../store';
import RoleRoute from '../components/RoleRoute';

const renderAt = (user, path = '/employer') => render(
  <Provider store={createStore({ auth: { token: user ? 't' : null, user, status: 'idle' } })}>
    <MemoryRouter initialEntries={[path]}>
      <Routes>
        <Route path="/" element={<p>Home page</p>} />
        <Route path="/login" element={<p>Login page</p>} />
        <Route element={<RoleRoute roles={['employer']} />}><Route path="/employer" element={<p>Employer area</p>} /></Route>
      </Routes>
    </MemoryRouter>
  </Provider>,
);

describe('RoleRoute', () => {
  test('sends visitors to the login page', () => {
    renderAt(null);
    expect(screen.getByText('Login page')).toBeInTheDocument();
  });
  test('sends the wrong role home', () => {
    renderAt({ id: 1, role: 'seeker', name: 'Ayesha' });
    expect(screen.getByText('Home page')).toBeInTheDocument();
  });
  test('lets the right role in', () => {
    renderAt({ id: 2, role: 'employer', name: 'Sara' });
    expect(screen.getByText('Employer area')).toBeInTheDocument();
  });
});
