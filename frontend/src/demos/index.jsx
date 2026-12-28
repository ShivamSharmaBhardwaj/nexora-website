import { lazy, Suspense } from 'react';
import { Spinner } from '../components/ui';
import Hrms from './Hrms';

export const demos = {
  hrms: Hrms, 'property-management': lazy(() => import('./Property')), billing: lazy(() => import('./Billing')),
  'whatsapp-bot': lazy(() => import('./WhatsApp')), 'task-management': lazy(() => import('./Tasks')), 'complaint-management': lazy(() => import('./Complaints')),
};

export function DemoFrame({ slug, title, bare }) {
  const Demo = demos[slug];
  if (!Demo) return null;
  return (
    <div id="demo" className="card overflow-hidden shadow-2xl shadow-navy/10">
      {!bare && <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line bg-mist px-4 py-2.5 text-sm sm:px-6"><span className="font-semibold text-ink">{title}</span><span>Sample data. Resets when you reload.</span></div>}
      <div className="min-h-[380px] p-4 sm:p-6"><Suspense fallback={<div className="flex h-80 items-center justify-center"><Spinner /></div>}><Demo /></Suspense></div>
    </div>
  );
}
