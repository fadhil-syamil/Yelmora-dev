'use client';

import { useServices } from '@/components/data-provider';

export function Marquee() {
  const services = useServices();
  if (services.length === 0) return null;

  return (
    <div className="on-navy border-y border-on-navy/10 bg-navy-900">
      <div
        role="region"
        aria-label="Ringkasan layanan"
        tabIndex={0}
        className="overflow-x-auto focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-cyan-300"
      >
        <ul className="flex w-max items-center divide-x divide-on-navy/15 px-4 py-3 sm:px-8">
          {services.map((service) => (
            <li key={service.id} className="px-4 text-sm whitespace-nowrap text-on-navy-dim">
              {service.name}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
