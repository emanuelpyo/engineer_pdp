import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';

// Mock the axios wrapper before importing components
vi.mock('../api/axios', () => ({
  default: {
    post: vi.fn(),
    get: vi.fn(),
  },
}));

// Mock react-router-dom useNavigate
vi.mock('react-router-dom', async () => {
  const actual = await vi.importActual<any>('react-router-dom');
  return {
    ...actual,
    useNavigate: () => vi.fn(),
    useParams: () => ({ code: 'M1' }),
  };
});

import api from '../api/axios';
import { AuthProvider } from '../context/AuthContext';
import Dashboard from '../pages/Dashboard';

const mockedApi = api as unknown as { post: ReturnType<typeof vi.fn>; get: ReturnType<typeof vi.fn> };

// Mock localStorage
const localStorageMock = {
  getItem: vi.fn(),
  setItem: vi.fn(),
  removeItem: vi.fn(),
};
Object.defineProperty(window, 'localStorage', { value: localStorageMock });

describe('Dashboard KPI cards', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    localStorageMock.getItem.mockReturnValue('token');
  });

  it('displays KPI values from /api/kpi', async () => {
    const kpiResponse = {
      availability: 98.5,
      mtbf: 400.0,
      mttr: 2.0,
      total_downtime: 10.0,
      incident_count: 5,
      open_issues: 2,
      readiness: { run_units: 50, total_units: 56 },
      units_breakdown: { run: 50, pm: 4, breakdown: 2 },
    };

    mockedApi.get.mockImplementation(async (url: string) => {
      if (url === '/user') {
        return { data: { id: 1, name: 'Admin', email: 'a@b.c', roles: ['Admin'] } };
      }
      if (url === '/kpi') {
        return { data: kpiResponse };
      }
      if (url === '/logs') {
        return { data: { data: [], meta: { current_page: 1, last_page: 1 } } };
      }
      if (url === '/machines') {
        return {
          data: {
            data: [
              { id: 1, code: 'M1', name: 'Machine 1', category: 'Cat', user_area: 'Area', units: 1 },
            ],
            meta: { current_page: 1, last_page: 1 },
          },
        };
      }
      return { data: {} };
    });

    const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });
    render(
      <QueryClientProvider client={queryClient}>
        <AuthProvider>
          <MemoryRouter initialEntries={['/']}>
            <Dashboard />
          </MemoryRouter>
        </AuthProvider>
      </QueryClientProvider>,
    );

    await waitFor(() => {
      expect(screen.getByText('98.5%')).toBeInTheDocument();
    });
    expect(screen.getByText('400')).toBeInTheDocument();
    expect(screen.getByText('2')).toBeInTheDocument();
    expect(screen.getByText('10')).toBeInTheDocument();
    expect(screen.getByText('50 / 56')).toBeInTheDocument();
  });
});
