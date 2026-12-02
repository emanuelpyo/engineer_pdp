import { describe, it, expect, vi, beforeEach } from 'vitest';
import type { ReactNode } from 'react';
import { render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';

// Mock the axios wrapper before importing components
vi.mock('../api/axios', () => ({
  default: {
    post: vi.fn(),
    put: vi.fn(),
    delete: vi.fn(),
    get: vi.fn(),
  },
}));

import api from '../api/axios';
import { AuthProvider } from '../context/AuthContext';
import Machines from '../pages/Machines';
import Logs from '../pages/Logs';

const mockedApi = api as unknown as {
  post: ReturnType<typeof vi.fn>;
  put: ReturnType<typeof vi.fn>;
  delete: ReturnType<typeof vi.fn>;
  get: ReturnType<typeof vi.fn>;
};

describe('Role-based access', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    localStorage.clear();
    localStorage.setItem('auth_token', 'token');
  });

  function renderPage(roles: string[], page: ReactNode) {
    const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });
    mockedApi.get.mockImplementation(async (url: string) => {
      if (url === '/user') return { data: { data: { id: 1, name: 'User', email: 'u@x.y', roles } } };
      if (url === '/machines') return { data: { data: [], meta: { current_page: 1, last_page: 1 } } };
      if (url === '/logs') return { data: { data: [], meta: { current_page: 1, last_page: 1 } } };
      return { data: {} };
    });
    return render(
      <QueryClientProvider client={queryClient}>
        <AuthProvider>
          <MemoryRouter initialEntries={['/']}>
            {page}
          </MemoryRouter>
        </AuthProvider>
      </QueryClientProvider>,
    );
  }

  it('viewer does not see mutation actions', async () => {
    renderPage(['Viewer'], <Machines />);
    await waitFor(() => {
      expect(screen.queryByText('Loading…')).not.toBeInTheDocument();
    });
    expect(screen.queryByRole('button', { name: /\+ add machine/i })).not.toBeInTheDocument();
  });

  it('editor sees create/edit actions', async () => {
    renderPage(['Editor'], <Machines />);
    await waitFor(() => {
      expect(screen.getByRole('button', { name: /\+ add machine/i })).toBeInTheDocument();
    });
  });

  it('admin sees create/edit actions', async () => {
    renderPage(['Admin'], <Machines />);
    await waitFor(() => {
      expect(screen.getByRole('button', { name: /\+ add machine/i })).toBeInTheDocument();
    });
  });

  it('editor sees add log action', async () => {
    renderPage(['Editor'], <Logs />);
    await waitFor(() => {
      expect(screen.getByRole('button', { name: /\+ add log/i })).toBeInTheDocument();
    });
  });

  it('viewer does not see add log action', async () => {
    renderPage(['Viewer'], <Logs />);
    await waitFor(() => {
      expect(screen.queryByText('Loading…')).not.toBeInTheDocument();
    });
    expect(screen.queryByRole('button', { name: /\+ add log/i })).not.toBeInTheDocument();
  });
});
