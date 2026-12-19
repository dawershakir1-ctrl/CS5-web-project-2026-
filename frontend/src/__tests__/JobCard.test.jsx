import { render, screen } from '@testing-library/react';
import { Provider } from 'react-redux';
import { MemoryRouter } from 'react-router-dom';
import { createStore } from '../store';
import JobList from '../components/JobList';

const job = (over = {}) => ({
  id: 1, title: 'React Developer', type: 'full-time', location: 'Islamabad', salaryMin: 120000, salaryMax: 180000,
  createdAt: new Date().toISOString(), isFeatured: false, company: { name: 'TechNova Pakistan' }, ...over,
});

const renderList = (props, user = null) => render(
  <Provider store={createStore({ auth: { token: user ? 't' : null, user, status: 'idle' } })}>
    <MemoryRouter><JobList {...props} /></MemoryRouter>
  </Provider>,
);

describe('JobList', () => {
  test('shows title, company, location, type and salary range', () => {
    renderList({ items: [job()] });
    expect(screen.getByRole('link', { name: 'React Developer' })).toHaveAttribute('href', '/jobs/1');
    expect(screen.getByText('TechNova Pakistan')).toBeInTheDocument();
    expect(screen.getByText('Islamabad')).toBeInTheDocument();
    expect(screen.getByText('Full-time')).toBeInTheDocument();
    expect(screen.getByText('Rs 120k - 180k / month')).toBeInTheDocument();
  });

  test('marks featured jobs', () => {
    renderList({ items: [job({ isFeatured: true })] });
    expect(screen.getByText('Featured')).toBeInTheDocument();
  });

  test('offers Save to job seekers and visitors, but not to employers', () => {
    const { unmount } = renderList({ items: [job()] });
    expect(screen.getByRole('button', { name: /save/i })).toBeInTheDocument();
    unmount();
    renderList({ items: [job()] }, { id: 2, role: 'employer', name: 'Sara' });
    expect(screen.queryByRole('button', { name: /save/i })).not.toBeInTheDocument();
  });

  test('shows empty and loading states', () => {
    const { unmount } = renderList({ items: [] });
    expect(screen.getByText('No jobs found')).toBeInTheDocument();
    unmount();
    renderList({ items: [], status: 'loading' });
    expect(screen.getByRole('status')).toHaveTextContent('Loading jobs');
  });
});
