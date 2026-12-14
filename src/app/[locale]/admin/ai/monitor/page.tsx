import type { Metadata } from 'next';
import AiMonitorPage from '@/views/pages/admin/ai/monitor';

export const metadata: Metadata = { title: 'Monitor AI - FastE Admin' };

export default function AiMonitorRoute() {
  return <AiMonitorPage />;
}
