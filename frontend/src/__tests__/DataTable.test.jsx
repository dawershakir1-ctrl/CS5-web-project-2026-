import { fireEvent, render, screen, within } from '@testing-library/react';
import DataTable from '../components/DataTable';

const columns = [{ accessorKey: 'name', header: 'Name' }, { accessorKey: 'city', header: 'City' }];
const data = Array.from({ length: 12 }, (_, i) => ({ name: `User ${String(i + 1).padStart(2, '0')}`, city: i % 2 ? 'Lahore' : 'Gilgit' }));

describe('DataTable (TanStack Table)', () => {
  test('paginates', () => {
    render(<DataTable columns={columns} data={data} pageSize={5} />);
    expect(screen.getByText('Showing 1 to 5 of 12')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Next' }));
    expect(screen.getByText('Showing 6 to 10 of 12')).toBeInTheDocument();
    expect(screen.getByText('User 06')).toBeInTheDocument();
  });

  test('filters with the search box', () => {
    render(<DataTable columns={columns} data={data} pageSize={5} />);
    fireEvent.change(screen.getByLabelText('Search table'), { target: { value: 'gilgit' } });
    expect(screen.getByText('Showing 1 to 5 of 6')).toBeInTheDocument();
    expect(screen.queryByText('Lahore')).not.toBeInTheDocument();
  });

  test('sorts when a header is clicked', () => {
    render(<DataTable columns={columns} data={data} pageSize={3} />);
    const header = screen.getByRole('columnheader', { name: /Name/ });
    fireEvent.click(header);
    fireEvent.click(header);
    expect(header).toHaveAttribute('aria-sort', 'descending');
    const firstRow = screen.getAllByRole('row')[1];
    expect(within(firstRow).getByText('User 12')).toBeInTheDocument();
  });

  test('shows the empty message', () => {
    render(<DataTable columns={columns} data={[]} empty="Nothing here" />);
    expect(screen.getByText('Nothing here')).toBeInTheDocument();
  });
});
