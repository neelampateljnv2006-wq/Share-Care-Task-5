import React from 'react';
import { ShieldCheck, FileBadge2, Award, Landmark } from 'lucide-react';

const CREDENTIALS = [
  { label: '80G Tax Exemption', icon: FileBadge2, status: '[Placeholder • Ref Pending]' },
  { label: '12A Registration', icon: ShieldCheck, status: '[Placeholder • Ref Pending]' },
  { label: 'CSR-1 Compliant', icon: Award, status: '[Placeholder • Ref Pending]' },
  { label: 'NITI Aayog Darpan', icon: Landmark, status: '[Placeholder • ID Pending]' },
];

export default function CredibilityStrip() {
  return (
    <section
      aria-label="Compliance and credibility placeholders"
      className="bg-[#54232F] text-[#FFF8F0] border-y border-[#EADBCB]/15"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="shrink-0">
            <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#D9784A]">
              Transparency &amp; Credentials
            </p>
            <p className="text-xs text-[#EADBCB]/80 mt-0.5">
              Official registration numbers pending verification
            </p>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 lg:gap-4 w-full lg:w-auto">
            {CREDENTIALS.map((cred) => {
              const Icon = cred.icon;
              return (
                <div
                  key={cred.label}
                  className="flex items-center gap-2.5 px-3.5 py-2.5 rounded-2xl bg-[#FFF8F0]/10 border border-[#FFF8F0]/15"
                >
                  <Icon className="w-4 h-4 text-[#D9784A] shrink-0" />
                  <div className="min-w-0">
                    <p className="text-xs font-bold text-[#FFF8F0] leading-tight truncate">
                      {cred.label}
                    </p>
                    <p className="text-[10px] text-[#EADBCB]/75 truncate">{cred.status}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
