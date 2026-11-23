import type { ChartConfig } from '@/src/components/ui/chart';

export const trendChartConfig = {
  registrations: {
    label: 'Registrasi diterima',
    color: 'var(--color-chart-primary)'
  }
} satisfies ChartConfig;

export const upcomingChartConfig = {
  approved: {
    label: 'Disetujui',
    color: 'var(--color-chart-approved)'
  },
  pending: {
    label: 'Menunggu',
    color: 'var(--color-chart-primary)'
  }
} satisfies ChartConfig;

export const statusChartConfig = {
  pending: { label: 'Menunggu', color: 'var(--color-chart-primary)' },
  approved: { label: 'Disetujui', color: 'var(--color-chart-approved)' },
  completed: { label: 'Selesai', color: 'var(--color-chart-completed)' },
  declined: { label: 'Ditolak', color: 'var(--color-chart-declined)' },
  cancelled: { label: 'Batal', color: 'var(--color-chart-cancelled)' }
} satisfies ChartConfig;

export const purposeChartConfig = {
  count: { label: 'Reservasi', color: 'var(--color-chart-accent)' }
} satisfies ChartConfig;
