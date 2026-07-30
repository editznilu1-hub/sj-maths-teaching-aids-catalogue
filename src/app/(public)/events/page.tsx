'use client';

import React from 'react';
import { InstitutionSection } from '@/components/InstitutionSection';

export default function PublicEventsPage() {
  return (
    <main style={{ paddingTop: 'calc(var(--nav-height) + 20px)', minHeight: '80vh' }}>
      <InstitutionSection />
    </main>
  );
}
