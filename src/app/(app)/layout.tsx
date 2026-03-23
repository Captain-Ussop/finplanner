import { AppShell } from '@/components/layout/AppShell';

export default function AppLayout({ children }: { children: React.ReactNode }) {
  // Application shell wrapping all authenticated pages
  return <AppShell>{children}</AppShell>;
}
