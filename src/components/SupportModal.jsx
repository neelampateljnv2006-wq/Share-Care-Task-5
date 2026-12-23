import React, { useEffect, useState } from 'react';
import {
  X,
  Copy,
  Check,
  QrCode,
  Building2,
  Smartphone,
  ShieldAlert,
  HandHeart,
  Utensils,
  Shirt,
  Heart,
} from 'lucide-react';

// Update these placeholder values once InAmigos Foundation provides official details.
const OFFICIAL_SUPPORT_DETAILS = {
  upiId: '[inamigos.sharecare@upi — PLACEHOLDER]',
  upiDisplayName: 'InAmigos Foundation — Project SEWA [PLACEHOLDER]',
  bank: {
    accountName: '[Official Account Name — Pending]',
    bankName: '[Official Bank Name — Pending]',
    accountNumber: '[XXXX XXXX XXXX — Pending]',
    ifscCode: '[XXXX0XXXXXX — Pending]',
    branch: '[Official Branch, Madhya Pradesh — Pending]',
  },
};

function CopyButton({ value, label }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  return (
    <button
      type="button"
      onClick={handleCopy}
      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#EADBCB]/70 hover:bg-[#54232F] text-[#54232F] hover:text-[#FFF8F0] text-xs font-semibold transition-colors shrink-0"
      aria-label={`Copy ${label}`}
    >
      {copied ? (
        <>
          <Check className="w-3.5 h-3.5" />
          Copied
        </>
      ) : (
        <>
          <Copy className="w-3.5 h-3.5" />
          Copy
        </>
      )}
    </button>
  );
}

export function SupportBannerCard({ onOpenModal }) {
  return (
    <div className="max-w-4xl mx-auto mb-10 rounded-[28px] bg-[#54232F] text-[#FFF8F0] p-6 sm:p-8 shadow-xl border border-[#54232F]">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="space-y-2.5 max-w-2xl">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#FFF8F0]/10 border border-[#FFF8F0]/20 text-[#EADBCB] text-[11px] font-bold uppercase tracking-wider">
            <HandHeart className="w-3.5 h-3.5 text-[#D9784A]" />
            Support a Meal • Share Warmth
          </div>
          <h3 className="font-serif text-2xl sm:text-3xl font-bold text-[#FFF8F0]">
            Support a Meal / Share Warmth
          </h3>
          <p className="text-sm text-[#EADBCB] leading-relaxed">
            Prefer direct UPI or bank transfer details? Preview our upcoming official contribution
            card for <strong>InAmigos Foundation (Project SEWA)</strong>. Payment details are
            clearly marked as placeholders until verified official accounts are published.
          </p>
        </div>

        <div className="flex flex-col sm:flex-row md:flex-col items-stretch sm:items-center md:items-end gap-3 shrink-0">
          <button
            type="button"
            onClick={onOpenModal}
            className="px-6 py-3.5 rounded-full bg-[#D9784A] text-[#FFF8F0] text-sm font-semibold hover:bg-[#FFF8F0] hover:text-[#54232F] transition-colors shadow-md inline-flex items-center justify-center gap-2"
          >
            <QrCode className="w-4 h-4" />
            View UPI &amp; Bank Details
          </button>
          <span className="text-[11px] text-[#EADBCB]/75 text-center md:text-right">
            Status: Placeholder Details Only
          </span>
        </div>
      </div>
    </div>
  );
}

export default function SupportModal({ isOpen, onClose }) {
  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = prevOverflow;
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-[70] flex items-center justify-center p-4 sm:p-6 bg-[#292525]/65 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="support-modal-title"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-3xl max-h-[90vh] overflow-y-auto rounded-[32px] bg-[#FFF8F0] border border-[#EADBCB] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="sticky top-0 z-10 flex items-start justify-between gap-4 px-6 sm:px-8 py-5 bg-[#54232F] text-[#FFF8F0]">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#D9784A]">
              InAmigos Foundation • Project SEWA
            </p>
            <h2 id="support-modal-title" className="font-serif text-2xl sm:text-3xl font-bold mt-1">
              Support a Meal / Share Warmth
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close support details modal"
            className="p-2 rounded-full bg-[#FFF8F0]/10 hover:bg-[#D9784A] text-[#FFF8F0] transition-colors shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="p-6 sm:p-8 space-y-6">
          {/* Placeholder Warning */}
          <div className="flex items-start gap-3 p-4 rounded-2xl bg-[#EADBCB]/60 border border-[#D9784A]/50 text-sm text-[#54232F]">
            <ShieldAlert className="w-5 h-5 text-[#D9784A] shrink-0 mt-0.5" />
            <div>
              <p className="font-bold">Placeholder Details — Do Not Transfer Yet</p>
              <p className="text-xs sm:text-sm text-[#292525]/85 mt-0.5 leading-relaxed">
                The UPI ID, QR code, and bank account details below are clearly marked placeholders.
                Please replace them with official verified InAmigos Foundation banking details
                before accepting live contributions.
              </p>
            </div>
          </div>

          {/* Suggested Pathways (non-monetary framing) */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {[
              { icon: Utensils, title: 'Meal Sharing', note: 'Sponsor warm meals or dry rations' },
              { icon: Shirt, title: 'Share Warmth', note: 'Support blankets & winter wear drives' },
              { icon: Heart, title: 'Community Drives', note: 'Help logistics & local outreach kits' },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.title}
                  className="p-4 rounded-2xl bg-[#EADBCB]/30 border border-[#EADBCB] flex items-start gap-3"
                >
                  <div className="w-9 h-9 rounded-xl bg-[#FFF8F0] text-[#D9784A] flex items-center justify-center shrink-0">
                    <Icon className="w-4 h-4" />
                  </div>
                  <div>
                    <p className="font-serif font-bold text-sm text-[#54232F]">{item.title}</p>
                    <p className="text-[11px] text-[#292525]/75 mt-0.5">{item.note}</p>
                  </div>
                </div>
              );
            })}
          </div>

          {/* UPI + QR Row */}
          <div className="grid grid-cols-1 md:grid-cols-12 gap-5">
            {/* QR Placeholder */}
            <div className="md:col-span-5 p-6 rounded-3xl bg-[#EADBCB]/35 border-2 border-dashed border-[#D9784A]/50 flex flex-col items-center justify-center text-center gap-3">
              <div className="w-36 h-36 rounded-2xl bg-[#FFF8F0] border border-[#EADBCB] flex flex-col items-center justify-center text-[#54232F] shadow-inner">
                <QrCode className="w-16 h-16 text-[#54232F]/75" />
                <span className="text-[10px] font-bold uppercase tracking-widest text-[#D9784A] mt-2">
                  QR Placeholder
                </span>
              </div>
              <div>
                <p className="font-serif font-bold text-sm text-[#54232F]">
                  Official UPI QR Code
                </p>
                <p className="text-xs text-[#292525]/70 mt-0.5">
                  Replace this box with the official verified QR image
                </p>
              </div>
            </div>

            {/* UPI Details */}
            <div className="md:col-span-7 space-y-4 flex flex-col justify-between">
              <div className="p-5 rounded-3xl bg-[#FFF8F0] border border-[#EADBCB] shadow-sm space-y-3">
                <div className="flex items-center gap-2 text-[#54232F]">
                  <Smartphone className="w-5 h-5 text-[#D9784A]" />
                  <h3 className="font-serif text-lg font-bold">UPI Transfer (Placeholder)</h3>
                </div>
                <p className="text-xs text-[#292525]/70">
                  Payee Name: <strong>{OFFICIAL_SUPPORT_DETAILS.upiDisplayName}</strong>
                </p>
                <div className="flex items-center justify-between gap-2 p-3 rounded-xl bg-[#EADBCB]/40 border border-[#EADBCB]">
                  <code className="text-xs sm:text-sm font-semibold text-[#54232F] break-all">
                    {OFFICIAL_SUPPORT_DETAILS.upiId}
                  </code>
                  <CopyButton value={OFFICIAL_SUPPORT_DETAILS.upiId} label="UPI ID" />
                </div>
              </div>

              {/* Bank Transfer Details */}
              <div className="p-5 rounded-3xl bg-[#FFF8F0] border border-[#EADBCB] shadow-sm space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 text-[#54232F]">
                    <Building2 className="w-5 h-5 text-[#D9784A]" />
                    <h3 className="font-serif text-lg font-bold">Bank Details (Placeholder)</h3>
                  </div>
                  <CopyButton
                    value={`Account Name: ${OFFICIAL_SUPPORT_DETAILS.bank.accountName}\nBank: ${OFFICIAL_SUPPORT_DETAILS.bank.bankName}\nAccount Number: ${OFFICIAL_SUPPORT_DETAILS.bank.accountNumber}\nIFSC: ${OFFICIAL_SUPPORT_DETAILS.bank.ifscCode}\nBranch: ${OFFICIAL_SUPPORT_DETAILS.bank.branch}`}
                    label="bank details"
                  />
                </div>
                <dl className="grid grid-cols-1 gap-2 text-xs sm:text-sm">
                  {[
                    ['Account Name', OFFICIAL_SUPPORT_DETAILS.bank.accountName],
                    ['Bank Name', OFFICIAL_SUPPORT_DETAILS.bank.bankName],
                    ['Account No.', OFFICIAL_SUPPORT_DETAILS.bank.accountNumber],
                    ['IFSC Code', OFFICIAL_SUPPORT_DETAILS.bank.ifscCode],
                    ['Branch', OFFICIAL_SUPPORT_DETAILS.bank.branch],
                  ].map(([label, val]) => (
                    <div
                      key={label}
                      className="flex flex-col sm:flex-row sm:items-center justify-between gap-0.5 py-1.5 border-b border-[#EADBCB]/60 last:border-b-0"
                    >
                      <dt className="text-[#292525]/65 font-medium">{label}</dt>
                      <dd className="text-[#54232F] font-semibold sm:text-right">{val}</dd>
                    </div>
                  ))}
                </dl>
              </div>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-2 border-t border-[#EADBCB]">
            <p className="text-xs text-[#292525]/70">
              For in-kind food or clothing pledges, please use the Contribution &amp; Volunteer Form
              below.
            </p>
            <button
              type="button"
              onClick={onClose}
              className="w-full sm:w-auto px-6 py-2.5 rounded-full bg-[#54232F] text-[#FFF8F0] text-sm font-semibold hover:bg-[#D9784A] transition-colors"
            >
              Close Preview
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
