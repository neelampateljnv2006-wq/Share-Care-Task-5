import React, { useState, useEffect, useCallback } from 'react';
import {
  ArrowLeft,
  ShieldCheck,
  LogOut,
  Users,
  Mail,
  MessageSquareHeart,
  BarChart3,
  Loader2,
  AlertCircle,
  CheckCircle2,
  RefreshCw,
  Trash2,
  Save,
  Plus,
  Lock,
  HandHeart,
  Search,
  Download,
} from 'lucide-react';
import { supabase, isSupabaseConfigured, supabaseConfigError } from '../lib/supabase';

function escapeCsvCell(value) {
  let str = value === null || value === undefined ? '' : String(value);
  // Mitigate spreadsheet formula injection when opened in Excel/Sheets
  if (/^[=+\-@\t\r]/.test(str)) {
    str = `'${str}`;
  }
  return `"${str.replace(/"/g, '""')}"`;
}

function downloadCsv(filename, headers, rows) {
  const csvLines = [
    headers.map(escapeCsvCell).join(','),
    ...rows.map((row) => row.map(escapeCsvCell).join(',')),
  ];
  const blob = new Blob([`\uFEFF${csvLines.join('\r\n')}`], {
    type: 'text/csv;charset=utf-8;',
  });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', filename);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

function formatDateTime(ts) {
  if (!ts) return '—';
  try {
    return new Date(ts).toLocaleString('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return '—';
  }
}

async function fetchOrdered(tableName) {
  let { data, error } = await supabase
    .from(tableName)
    .select('*')
    .order('created_at', { ascending: false });

  if (error && error.message?.toLowerCase().includes('created_at')) {
    const retry = await supabase.from(tableName).select('*');
    data = retry.data;
    error = retry.error;
  }
  return { data: data || [], error };
}

export default function AdminPortal({ onBack, onPublicDataChanged }) {
  const [session, setSession] = useState(null);
  const [checkingAuth, setCheckingAuth] = useState(true);

  // Login form state
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [authLoading, setAuthLoading] = useState(false);
  const [authError, setAuthError] = useState('');

  // Dashboard state
  const [activeTab, setActiveTab] = useState('involvement');
  const [involvementRows, setInvolvementRows] = useState([]);
  const [contactRows, setContactRows] = useState([]);
  const [kindnessRows, setKindnessRows] = useState([]);
  const [metricRows, setMetricRows] = useState([]);
  const [metricDrafts, setMetricDrafts] = useState({});
  const [loadingData, setLoadingData] = useState(false);
  const [dataError, setDataError] = useState('');
  const [actionFeedback, setActionFeedback] = useState({ type: '', message: '' });

  // Filters & row action states
  const [involvementFilter, setInvolvementFilter] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [confirmDeleteId, setConfirmDeleteId] = useState(null);
  const [deletingId, setDeletingId] = useState(null);
  const [savingMetricKey, setSavingMetricKey] = useState(null);

  // New metric form
  const [newMetric, setNewMetric] = useState({
    label: '',
    current_value: 0,
    target_value: 1000,
    is_verified: false,
  });
  const [addingMetric, setAddingMetric] = useState(false);

  const showToast = (type, message) => {
    setActionFeedback({ type, message });
    if (type === 'success') {
      setTimeout(() => {
        setActionFeedback((prev) => (prev.message === message ? { type: '', message: '' } : prev));
      }, 3500);
    }
  };

  // Monitor Supabase Auth session
  useEffect(() => {
    if (!isSupabaseConfigured || !supabase) {
      setCheckingAuth(false);
      return;
    }

    let mounted = true;
    supabase.auth.getSession().then(({ data }) => {
      if (mounted) {
        setSession(data?.session ?? null);
        setCheckingAuth(false);
      }
    });

    const { data: listener } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      if (mounted) {
        setSession(nextSession ?? null);
      }
    });

    return () => {
      mounted = false;
      listener?.subscription?.unsubscribe();
    };
  }, []);

  const loadAllData = useCallback(async () => {
    if (!isSupabaseConfigured || !supabase || !session) return;
    setLoadingData(true);
    setDataError('');
    try {
      const [invRes, contactRes, kwRes, metRes] = await Promise.all([
        fetchOrdered('involvement_submissions'),
        fetchOrdered('contact_messages'),
        fetchOrdered('kindness_wall'),
        supabase.from('impact_metrics').select('*'),
      ]);

      const errors = [
        invRes.error && `involvement_submissions: ${invRes.error.message}`,
        contactRes.error && `contact_messages: ${contactRes.error.message}`,
        kwRes.error && `kindness_wall: ${kwRes.error.message}`,
        metRes.error && `impact_metrics: ${metRes.error.message}`,
      ].filter(Boolean);

      setInvolvementRows(invRes.data);
      setContactRows(contactRes.data);
      setKindnessRows(kwRes.data);

      const metricsData = metRes.data || [];
      setMetricRows(metricsData);

      const drafts = {};
      metricsData.forEach((m, idx) => {
        const key = m.id ?? `${m.label}-${idx}`;
        drafts[key] = {
          current_value: m.current_value ?? 0,
          target_value: m.target_value ?? 0,
          is_verified: Boolean(m.is_verified),
        };
      });
      setMetricDrafts(drafts);

      if (errors.length > 0) {
        setDataError(
          `Some tables could not be loaded (check authenticated RLS policies): ${errors.join(' | ')}`
        );
      }
    } catch (err) {
      setDataError(err?.message || 'Failed to load admin dashboard data.');
    } finally {
      setLoadingData(false);
    }
  }, [session]);

  useEffect(() => {
    if (session) {
      loadAllData();
    }
  }, [session, loadAllData]);

  const handleLogin = async (e) => {
    e.preventDefault();
    setAuthError('');

    if (!isSupabaseConfigured || !supabase) {
      setAuthError(
        supabaseConfigError ||
          'Supabase is not configured yet. Please add real credentials to .env.local.'
      );
      return;
    }

    if (!email.trim() || !password) {
      setAuthError('Please enter both your email address and password.');
      return;
    }

    setAuthLoading(true);
    try {
      const { error } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });
      if (error) throw error;
      setPassword('');
    } catch (err) {
      setAuthError(err?.message || 'Sign-in failed. Please verify your email and password.');
    } finally {
      setAuthLoading(false);
    }
  };

  const handleSignOut = async () => {
    if (!supabase) return;
    await supabase.auth.signOut();
    setSession(null);
    setInvolvementRows([]);
    setContactRows([]);
    setKindnessRows([]);
    setMetricRows([]);
    setActionFeedback({ type: '', message: '' });
  };

  const handleDeleteNote = async (row) => {
    if (!supabase) return;
    const rowId = row.id;
    if (rowId === undefined || rowId === null) {
      showToast('error', 'Cannot delete note: missing "id" column on kindness_wall row.');
      return;
    }

    setDeletingId(rowId);
    try {
      const { error } = await supabase.from('kindness_wall').delete().eq('id', rowId);
      if (error) throw error;
      setKindnessRows((prev) => prev.filter((item) => item.id !== rowId));
      setConfirmDeleteId(null);
      showToast('success', 'Kindness Wall note deleted successfully.');
      onPublicDataChanged?.();
    } catch (err) {
      showToast('error', err?.message || 'Failed to delete note. Check admin DELETE RLS policy.');
    } finally {
      setDeletingId(null);
    }
  };

  const handleUpdateMetricDraft = (key, field, value) => {
    setMetricDrafts((prev) => ({
      ...prev,
      [key]: {
        ...prev[key],
        [field]: value,
      },
    }));
  };

  const handleSaveMetric = async (row, key) => {
    if (!supabase) return;
    const draft = metricDrafts[key];
    if (!draft) return;

    setSavingMetricKey(key);
    try {
      const updatePayload = {
        current_value: Number(draft.current_value) || 0,
        target_value: Number(draft.target_value) || 0,
        is_verified: Boolean(draft.is_verified),
      };

      const query = supabase.from('impact_metrics').update(updatePayload);
      const { error } =
        row.id !== undefined && row.id !== null
          ? await query.eq('id', row.id)
          : await query.eq('label', row.label);

      if (error) throw error;

      setMetricRows((prev) =>
        prev.map((m, idx) =>
          (m.id ?? `${m.label}-${idx}`) === key ? { ...m, ...updatePayload } : m
        )
      );
      showToast('success', `Updated "${row.label}" — public Impact Dashboard refreshed.`);
      onPublicDataChanged?.();
    } catch (err) {
      showToast(
        'error',
        err?.message || 'Failed to update metric. Check admin UPDATE RLS policy.'
      );
    } finally {
      setSavingMetricKey(null);
    }
  };

  const handleAddMetric = async (e) => {
    e.preventDefault();
    if (!supabase) return;
    if (!newMetric.label.trim()) {
      showToast('error', 'Please enter a metric label.');
      return;
    }

    setAddingMetric(true);
    try {
      const { error } = await supabase.from('impact_metrics').insert([
        {
          label: newMetric.label.trim(),
          current_value: Number(newMetric.current_value) || 0,
          target_value: Number(newMetric.target_value) || 0,
          is_verified: Boolean(newMetric.is_verified),
        },
      ]);
      if (error) throw error;
      setNewMetric({ label: '', current_value: 0, target_value: 1000, is_verified: false });
      showToast('success', 'New impact metric added and synced to the public dashboard.');
      await loadAllData();
      onPublicDataChanged?.();
    } catch (err) {
      showToast('error', err?.message || 'Failed to add metric. Check admin INSERT RLS policy.');
    } finally {
      setAddingMetric(false);
    }
  };

  const filteredInvolvement = involvementRows.filter((row) => {
    const matchesType =
      involvementFilter === 'All' || row.contribution_type === involvementFilter;
    const q = searchQuery.trim().toLowerCase();
    const matchesQuery =
      !q ||
      [row.name, row.email, row.phone, row.message, row.contribution_type]
        .filter(Boolean)
        .some((val) => String(val).toLowerCase().includes(q));
    return matchesType && matchesQuery;
  });

  const handleExportInvolvementCsv = () => {
    const headers = ['Name', 'Contribution Type', 'Email', 'Phone', 'Message', 'Submitted At'];
    const rows = filteredInvolvement.map((row) => [
      row.name || '',
      row.contribution_type || '',
      row.email || '',
      row.phone || '',
      row.message || '',
      row.created_at || '',
    ]);
    downloadCsv('share-care-involvement-submissions.csv', headers, rows);
    showToast('success', `Exported ${rows.length} involvement submission(s) to CSV.`);
  };

  const handleExportMessagesCsv = () => {
    const headers = ['Name', 'Email', 'Subject', 'Message', 'Submitted At'];
    const rows = contactRows.map((msg) => [
      msg.name || '',
      msg.email || '',
      msg.subject || '',
      msg.message || '',
      msg.created_at || '',
    ]);
    downloadCsv('share-care-contact-messages.csv', headers, rows);
    showToast('success', `Exported ${rows.length} contact message(s) to CSV.`);
  };

  const tabs = [
    {
      id: 'involvement',
      label: 'Involvement',
      count: involvementRows.length,
      icon: Users,
    },
    {
      id: 'messages',
      label: 'Contact Messages',
      count: contactRows.length,
      icon: Mail,
    },
    {
      id: 'kindness',
      label: 'Kindness Wall',
      count: kindnessRows.length,
      icon: MessageSquareHeart,
    },
    {
      id: 'metrics',
      label: 'Impact Metrics',
      count: metricRows.length,
      icon: BarChart3,
    },
  ];

  // ========================================================================
  // LOADING SESSION
  // ========================================================================
  if (checkingAuth) {
    return (
      <div className="min-h-screen bg-[#FFF8F0] flex flex-col items-center justify-center p-6 text-[#54232F]">
        <Loader2 className="w-8 h-8 animate-spin text-[#D9784A] mb-3" />
        <p className="text-sm font-medium">Checking Foundation Team session...</p>
      </div>
    );
  }

  // ========================================================================
  // UNAUTHENTICATED LOGIN VIEW
  // ========================================================================
  if (!session) {
    return (
      <div className="min-h-screen bg-[#FFF8F0] flex flex-col">
        {/* Top bar */}
        <header className="px-4 sm:px-8 h-20 flex items-center justify-between border-b border-[#EADBCB] bg-[#FFF8F0]">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-2 text-sm font-semibold text-[#54232F] hover:text-[#D9784A] transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Website
          </button>
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-full bg-[#54232F] flex items-center justify-center">
              <HandHeart className="w-4 h-4 text-[#FFF8F0]" />
            </div>
            <span className="font-serif font-bold text-[#54232F] hidden sm:inline">
              SHARE &amp; CARE
            </span>
          </div>
        </header>

        <main className="flex-1 flex items-center justify-center p-4 sm:p-6">
          <div className="w-full max-w-md rounded-[32px] bg-[#EADBCB]/40 border border-[#EADBCB] p-7 sm:p-10 shadow-xl space-y-6">
            <div className="text-center space-y-2">
              <div className="w-14 h-14 rounded-2xl bg-[#54232F] text-[#FFF8F0] flex items-center justify-center mx-auto shadow-md">
                <Lock className="w-6 h-6 text-[#D9784A]" />
              </div>
              <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#D9784A] pt-2">
                Authorized Staff Only
              </p>
              <h1 className="font-serif text-3xl font-bold text-[#54232F]">
                Foundation Team Login
              </h1>
              <p className="text-xs sm:text-sm text-[#292525]/75">
                Sign in with your InAmigos Foundation team account to manage submissions, moderate
                the Kindness Wall, and update live impact metrics.
              </p>
            </div>

            {!isSupabaseConfigured && (
              <div className="flex items-start gap-2.5 p-3.5 rounded-2xl bg-[#FFF8F0] border border-[#D9784A]/50 text-xs text-[#54232F]">
                <AlertCircle className="w-4 h-4 text-[#D9784A] shrink-0 mt-0.5" />
                <span>{supabaseConfigError}</span>
              </div>
            )}

            {authError && (
              <div
                role="alert"
                className="flex items-start gap-2.5 p-3.5 rounded-2xl bg-red-50 border border-red-200 text-xs text-red-800"
              >
                <AlertCircle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
                <span>{authError}</span>
              </div>
            )}

            <form onSubmit={handleLogin} className="space-y-4">
              <div>
                <label
                  htmlFor="admin-email"
                  className="block text-sm font-semibold text-[#54232F] mb-1.5"
                >
                  Team Email
                </label>
                <input
                  id="admin-email"
                  type="email"
                  autoComplete="email"
                  disabled={authLoading}
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="team@inamigos.org"
                  className="w-full px-4 py-3 rounded-xl bg-[#FFF8F0] border border-[#EADBCB] text-sm text-[#292525] focus:outline-none focus:ring-2 focus:ring-[#D9784A] disabled:opacity-60"
                />
              </div>

              <div>
                <label
                  htmlFor="admin-password"
                  className="block text-sm font-semibold text-[#54232F] mb-1.5"
                >
                  Password
                </label>
                <input
                  id="admin-password"
                  type="password"
                  autoComplete="current-password"
                  disabled={authLoading}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  className="w-full px-4 py-3 rounded-xl bg-[#FFF8F0] border border-[#EADBCB] text-sm text-[#292525] focus:outline-none focus:ring-2 focus:ring-[#D9784A] disabled:opacity-60"
                />
              </div>

              <button
                type="submit"
                disabled={authLoading}
                className="w-full py-3.5 rounded-full bg-[#54232F] text-[#FFF8F0] font-semibold text-sm hover:bg-[#D9784A] transition-colors shadow-md flex items-center justify-center gap-2 disabled:opacity-60"
              >
                {authLoading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Signing In...
                  </>
                ) : (
                  <>
                    <ShieldCheck className="w-4 h-4" />
                    Sign In to Admin Portal
                  </>
                )}
              </button>
            </form>

            <p className="text-[11px] text-center text-[#292525]/60">
              Admin accounts are managed in Supabase Auth. Public signup should remain disabled.
            </p>
          </div>
        </main>
      </div>
    );
  }

  // ========================================================================
  // AUTHENTICATED ADMIN DASHBOARD
  // ========================================================================
  return (
    <div className="min-h-screen bg-[#FFF8F0] text-[#292525]">
      {/* Header */}
      <header className="sticky top-0 z-40 bg-[#54232F] text-[#FFF8F0] shadow-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-full bg-[#D9784A] flex items-center justify-center shrink-0">
              <ShieldCheck className="w-5 h-5 text-[#FFF8F0]" />
            </div>
            <div className="min-w-0">
              <h1 className="font-serif font-bold text-lg sm:text-xl leading-none truncate">
                Share &amp; Care Admin Portal
              </h1>
              <p className="text-[11px] text-[#EADBCB] truncate mt-1">
                Signed in as {session.user?.email}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            <button
              type="button"
              onClick={loadAllData}
              disabled={loadingData}
              className="px-3.5 py-2 rounded-full bg-[#FFF8F0]/10 hover:bg-[#FFF8F0]/20 text-xs font-semibold inline-flex items-center gap-1.5 transition-colors disabled:opacity-60"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loadingData ? 'animate-spin' : ''}`} />
              <span className="hidden sm:inline">Refresh</span>
            </button>
            <button
              type="button"
              onClick={onBack}
              className="px-3.5 py-2 rounded-full bg-[#FFF8F0]/10 hover:bg-[#FFF8F0]/20 text-xs font-semibold inline-flex items-center gap-1.5 transition-colors"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Public Site</span>
            </button>
            <button
              type="button"
              onClick={handleSignOut}
              className="px-4 py-2 rounded-full bg-[#D9784A] hover:bg-[#FFF8F0] hover:text-[#54232F] text-xs font-semibold inline-flex items-center gap-1.5 transition-colors"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Sign Out</span>
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
        {/* Feedback Banner */}
        {actionFeedback.message && (
          <div
            role="status"
            className={`flex items-start gap-2.5 p-4 rounded-2xl text-sm border ${
              actionFeedback.type === 'success'
                ? 'bg-[#EADBCB]/50 border-[#54232F]/20 text-[#54232F]'
                : 'bg-red-50 border-red-200 text-red-800'
            }`}
          >
            {actionFeedback.type === 'success' ? (
              <CheckCircle2 className="w-5 h-5 text-[#D9784A] shrink-0 mt-0.5" />
            ) : (
              <AlertCircle className="w-5 h-5 text-red-600 shrink-0 mt-0.5" />
            )}
            <span>{actionFeedback.message}</span>
          </div>
        )}

        {dataError && (
          <div className="flex items-start gap-2.5 p-4 rounded-2xl bg-red-50 border border-red-200 text-xs sm:text-sm text-red-800">
            <AlertCircle className="w-5 h-5 text-red-600 shrink-0 mt-0.5" />
            <span>{dataError}</span>
          </div>
        )}

        {/* Summary KPI Strip */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`text-left p-5 rounded-2xl border-2 transition-all ${
                  active
                    ? 'bg-[#54232F] border-[#54232F] text-[#FFF8F0] shadow-lg'
                    : 'bg-[#EADBCB]/35 border-[#EADBCB] text-[#54232F] hover:border-[#D9784A]/60'
                }`}
              >
                <div className="flex items-center justify-between mb-3">
                  <Icon className={`w-5 h-5 ${active ? 'text-[#D9784A]' : 'text-[#D9784A]'}`} />
                  <span
                    className={`font-serif text-2xl font-bold ${
                      active ? 'text-[#FFF8F0]' : 'text-[#54232F]'
                    }`}
                  >
                    {tab.count}
                  </span>
                </div>
                <p className="text-xs sm:text-sm font-semibold">{tab.label}</p>
              </button>
            );
          })}
        </div>

        {/* Loading indicator */}
        {loadingData && (
          <div className="flex items-center gap-2 text-sm text-[#54232F]/80">
            <Loader2 className="w-4 h-4 animate-spin text-[#D9784A]" />
            <span>Loading records from Supabase...</span>
          </div>
        )}

        {/* Tab 1: Involvement Submissions */}
        {activeTab === 'involvement' && (
          <section className="rounded-3xl bg-[#FFF8F0] border border-[#EADBCB] p-5 sm:p-7 shadow-sm space-y-5">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div>
                <h2 className="font-serif text-2xl font-bold text-[#54232F]">
                  Donor &amp; Volunteer Submissions
                </h2>
                <p className="text-xs text-[#292525]/70 mt-0.5">
                  Records from <code className="font-mono">involvement_submissions</code>
                </p>
              </div>
              <div className="flex flex-col sm:flex-row gap-3">
                <div className="relative">
                  <Search className="w-4 h-4 text-[#292525]/50 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search name, email, city..."
                    className="pl-9 pr-4 py-2 rounded-full bg-[#EADBCB]/30 border border-[#EADBCB] text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-[#D9784A] w-full sm:w-56"
                  />
                </div>
                <select
                  value={involvementFilter}
                  onChange={(e) => setInvolvementFilter(e.target.value)}
                  className="px-4 py-2 rounded-full bg-[#EADBCB]/30 border border-[#EADBCB] text-xs sm:text-sm font-medium text-[#54232F] focus:outline-none focus:ring-2 focus:ring-[#D9784A]"
                >
                  <option value="All">All Types</option>
                  <option value="Donate Food">Donate Food</option>
                  <option value="Donate Clothes">Donate Clothes</option>
                  <option value="Become a Volunteer">Become a Volunteer</option>
                </select>
                <button
                  type="button"
                  disabled={filteredInvolvement.length === 0}
                  onClick={handleExportInvolvementCsv}
                  className="px-4 py-2 rounded-full bg-[#54232F] hover:bg-[#D9784A] text-[#FFF8F0] text-xs sm:text-sm font-semibold inline-flex items-center justify-center gap-1.5 transition-colors disabled:opacity-50 disabled:cursor-not-allowed whitespace-nowrap"
                >
                  <Download className="w-3.5 h-3.5" />
                  Export CSV
                </button>
              </div>
            </div>

            {filteredInvolvement.length === 0 ? (
              <p className="text-sm text-[#292525]/65 py-8 text-center">
                No involvement submissions found.
              </p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-sm">
                  <thead>
                    <tr className="border-b border-[#EADBCB] text-[11px] uppercase tracking-wider text-[#54232F]">
                      <th className="py-3 pr-4 font-bold">Name</th>
                      <th className="py-3 pr-4 font-bold">Type</th>
                      <th className="py-3 pr-4 font-bold">Contact</th>
                      <th className="py-3 pr-4 font-bold">Message / City</th>
                      <th className="py-3 font-bold">Submitted</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#EADBCB]/60">
                    {filteredInvolvement.map((row, idx) => (
                      <tr key={row.id ?? idx} className="align-top hover:bg-[#EADBCB]/20">
                        <td className="py-3.5 pr-4 font-semibold text-[#54232F] whitespace-nowrap">
                          {row.name || '—'}
                        </td>
                        <td className="py-3.5 pr-4 whitespace-nowrap">
                          <span className="px-2.5 py-1 rounded-full bg-[#EADBCB]/70 text-[#54232F] text-[11px] font-semibold">
                            {row.contribution_type || 'General'}
                          </span>
                        </td>
                        <td className="py-3.5 pr-4 text-xs space-y-0.5">
                          <div className="text-[#292525]">{row.email || '—'}</div>
                          <div className="text-[#292525]/70">{row.phone || '—'}</div>
                        </td>
                        <td className="py-3.5 pr-4 text-xs text-[#292525]/85 whitespace-pre-line max-w-xs">
                          {row.message || '—'}
                        </td>
                        <td className="py-3.5 text-xs text-[#292525]/65 whitespace-nowrap">
                          {formatDateTime(row.created_at)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        )}

        {/* Tab 2: Contact Messages */}
        {activeTab === 'messages' && (
          <section className="rounded-3xl bg-[#FFF8F0] border border-[#EADBCB] p-5 sm:p-7 shadow-sm space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h2 className="font-serif text-2xl font-bold text-[#54232F]">Contact Messages</h2>
                <p className="text-xs text-[#292525]/70 mt-0.5">
                  Records from <code className="font-mono">contact_messages</code>
                </p>
              </div>
              <button
                type="button"
                disabled={contactRows.length === 0}
                onClick={handleExportMessagesCsv}
                className="self-start sm:self-auto px-4 py-2 rounded-full bg-[#54232F] hover:bg-[#D9784A] text-[#FFF8F0] text-xs sm:text-sm font-semibold inline-flex items-center gap-1.5 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <Download className="w-3.5 h-3.5" />
                Export CSV
              </button>
            </div>

            {contactRows.length === 0 ? (
              <p className="text-sm text-[#292525]/65 py-8 text-center">
                No contact messages yet.
              </p>
            ) : (
              <div className="space-y-4">
                {contactRows.map((msg, idx) => (
                  <div
                    key={msg.id ?? idx}
                    className="p-5 rounded-2xl bg-[#EADBCB]/25 border border-[#EADBCB] space-y-2"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <span className="font-serif font-bold text-base text-[#54232F]">
                          {msg.subject || '(No Subject)'}
                        </span>
                        <span className="block text-xs text-[#292525]/75">
                          From <strong>{msg.name}</strong> ({msg.email})
                        </span>
                      </div>
                      <span className="text-[11px] text-[#292525]/60">
                        {formatDateTime(msg.created_at)}
                      </span>
                    </div>
                    <p className="text-sm text-[#292525]/90 whitespace-pre-line pt-1">
                      {msg.message}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </section>
        )}

        {/* Tab 3: Kindness Wall Moderation */}
        {activeTab === 'kindness' && (
          <section className="rounded-3xl bg-[#FFF8F0] border border-[#EADBCB] p-5 sm:p-7 shadow-sm space-y-5">
            <div>
              <h2 className="font-serif text-2xl font-bold text-[#54232F]">
                Kindness Wall Moderation
              </h2>
              <p className="text-xs text-[#292525]/70 mt-0.5">
                Review or delete notes from <code className="font-mono">kindness_wall</code>.
                Deletions reflect immediately on the public wall.
              </p>
            </div>

            {kindnessRows.length === 0 ? (
              <p className="text-sm text-[#292525]/65 py-8 text-center">
                No Kindness Wall notes found in Supabase.
              </p>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {kindnessRows.map((note, idx) => {
                  const isConfirming = confirmDeleteId === note.id;
                  const isDeleting = deletingId === note.id;
                  return (
                    <div
                      key={note.id ?? idx}
                      className="p-5 rounded-2xl bg-[#EADBCB]/25 border border-[#EADBCB] flex flex-col justify-between gap-4"
                    >
                      <div className="space-y-2">
                        <p className="font-serif italic text-[#54232F] leading-relaxed">
                          &ldquo;{note.note}&rdquo;
                        </p>
                        <div className="text-xs text-[#292525]/75">
                          <strong>{note.author_name || 'Anonymous Supporter'}</strong>
                          {note.city ? ` • ${note.city}` : ''}
                        </div>
                        <div className="text-[11px] text-[#292525]/55">
                          {formatDateTime(note.created_at)}
                        </div>
                      </div>

                      <div className="flex items-center justify-end gap-2 pt-3 border-t border-[#EADBCB]/70">
                        {isConfirming ? (
                          <>
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteId(null)}
                              className="px-3 py-1.5 rounded-full bg-[#EADBCB] text-[#54232F] text-xs font-semibold"
                            >
                              Cancel
                            </button>
                            <button
                              type="button"
                              disabled={isDeleting}
                              onClick={() => handleDeleteNote(note)}
                              className="px-3.5 py-1.5 rounded-full bg-red-600 hover:bg-red-700 text-white text-xs font-semibold inline-flex items-center gap-1.5 disabled:opacity-60"
                            >
                              {isDeleting ? (
                                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                              ) : (
                                <Trash2 className="w-3.5 h-3.5" />
                              )}
                              Confirm Delete
                            </button>
                          </>
                        ) : (
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(note.id)}
                            className="px-3.5 py-1.5 rounded-full bg-[#FFF8F0] border border-red-200 text-red-700 hover:bg-red-50 text-xs font-semibold inline-flex items-center gap-1.5 transition-colors"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                            Delete Note
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </section>
        )}

        {/* Tab 4: Impact Metrics Editor */}
        {activeTab === 'metrics' && (
          <section className="space-y-6">
            <div className="rounded-3xl bg-[#FFF8F0] border border-[#EADBCB] p-5 sm:p-7 shadow-sm space-y-5">
              <div>
                <h2 className="font-serif text-2xl font-bold text-[#54232F]">
                  Edit Live Impact Metrics
                </h2>
                <p className="text-xs text-[#292525]/70 mt-0.5">
                  Update <code className="font-mono">current_value</code>,{' '}
                  <code className="font-mono">target_value</code>, and{' '}
                  <code className="font-mono">is_verified</code> in{' '}
                  <code className="font-mono">impact_metrics</code>. Saved changes update the public
                  Impact Dashboard immediately.
                </p>
              </div>

              {metricRows.length === 0 ? (
                <p className="text-sm text-[#292525]/65 py-6 text-center">
                  No metrics in <code className="font-mono">impact_metrics</code> yet. Use the form
                  below to add your first metric.
                </p>
              ) : (
                <div className="space-y-4">
                  {metricRows.map((row, idx) => {
                    const key = row.id ?? `${row.label}-${idx}`;
                    const draft = metricDrafts[key] || {
                      current_value: row.current_value ?? 0,
                      target_value: row.target_value ?? 0,
                      is_verified: Boolean(row.is_verified),
                    };
                    const isSaving = savingMetricKey === key;

                    return (
                      <div
                        key={key}
                        className="p-5 rounded-2xl bg-[#EADBCB]/25 border border-[#EADBCB] grid grid-cols-1 lg:grid-cols-12 gap-4 items-end"
                      >
                        <div className="lg:col-span-3">
                          <p className="text-[11px] font-bold uppercase tracking-wider text-[#D9784A]">
                            Metric Label
                          </p>
                          <p className="font-serif font-bold text-lg text-[#54232F] mt-0.5">
                            {row.label}
                          </p>
                        </div>

                        <div className="lg:col-span-2">
                          <label className="block text-xs font-semibold text-[#54232F] mb-1">
                            Current Value
                          </label>
                          <input
                            type="number"
                            min="0"
                            value={draft.current_value}
                            onChange={(e) =>
                              handleUpdateMetricDraft(key, 'current_value', e.target.value)
                            }
                            className="w-full px-3 py-2 rounded-xl bg-[#FFF8F0] border border-[#EADBCB] text-sm focus:outline-none focus:ring-2 focus:ring-[#D9784A]"
                          />
                        </div>

                        <div className="lg:col-span-2">
                          <label className="block text-xs font-semibold text-[#54232F] mb-1">
                            Target Value
                          </label>
                          <input
                            type="number"
                            min="0"
                            value={draft.target_value}
                            onChange={(e) =>
                              handleUpdateMetricDraft(key, 'target_value', e.target.value)
                            }
                            className="w-full px-3 py-2 rounded-xl bg-[#FFF8F0] border border-[#EADBCB] text-sm focus:outline-none focus:ring-2 focus:ring-[#D9784A]"
                          />
                        </div>

                        <div className="lg:col-span-3 flex items-center h-10">
                          <label className="inline-flex items-center gap-2.5 cursor-pointer text-sm font-semibold text-[#54232F]">
                            <input
                              type="checkbox"
                              checked={draft.is_verified}
                              onChange={(e) =>
                                handleUpdateMetricDraft(key, 'is_verified', e.target.checked)
                              }
                              className="w-4 h-4 accent-[#54232F] rounded"
                            />
                            Mark as Verified
                          </label>
                        </div>

                        <div className="lg:col-span-2 flex justify-end">
                          <button
                            type="button"
                            disabled={isSaving}
                            onClick={() => handleSaveMetric(row, key)}
                            className="w-full lg:w-auto px-4 py-2.5 rounded-full bg-[#54232F] text-[#FFF8F0] hover:bg-[#D9784A] text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition-colors disabled:opacity-60"
                          >
                            {isSaving ? (
                              <Loader2 className="w-3.5 h-3.5 animate-spin" />
                            ) : (
                              <Save className="w-3.5 h-3.5" />
                            )}
                            Save
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Add New Metric Form */}
            <form
              onSubmit={handleAddMetric}
              className="rounded-3xl bg-[#EADBCB]/35 border border-[#EADBCB] p-5 sm:p-7 space-y-4"
            >
              <div className="flex items-center gap-2 text-[#54232F]">
                <Plus className="w-5 h-5 text-[#D9784A]" />
                <h3 className="font-serif text-xl font-bold">Add New Metric</h3>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-4 items-end">
                <div className="lg:col-span-4">
                  <label className="block text-xs font-semibold text-[#54232F] mb-1">Label *</label>
                  <input
                    type="text"
                    value={newMetric.label}
                    onChange={(e) => setNewMetric({ ...newMetric, label: e.target.value })}
                    placeholder="e.g. Meals Shared"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#FFF8F0] border border-[#EADBCB] text-sm focus:outline-none focus:ring-2 focus:ring-[#D9784A]"
                  />
                </div>
                <div className="lg:col-span-2">
                  <label className="block text-xs font-semibold text-[#54232F] mb-1">Current</label>
                  <input
                    type="number"
                    min="0"
                    value={newMetric.current_value}
                    onChange={(e) => setNewMetric({ ...newMetric, current_value: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#FFF8F0] border border-[#EADBCB] text-sm focus:outline-none focus:ring-2 focus:ring-[#D9784A]"
                  />
                </div>
                <div className="lg:col-span-2">
                  <label className="block text-xs font-semibold text-[#54232F] mb-1">Target</label>
                  <input
                    type="number"
                    min="0"
                    value={newMetric.target_value}
                    onChange={(e) => setNewMetric({ ...newMetric, target_value: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#FFF8F0] border border-[#EADBCB] text-sm focus:outline-none focus:ring-2 focus:ring-[#D9784A]"
                  />
                </div>
                <div className="lg:col-span-2 flex items-center h-10">
                  <label className="inline-flex items-center gap-2 text-xs font-semibold text-[#54232F] cursor-pointer">
                    <input
                      type="checkbox"
                      checked={newMetric.is_verified}
                      onChange={(e) => setNewMetric({ ...newMetric, is_verified: e.target.checked })}
                      className="w-4 h-4 accent-[#54232F]"
                    />
                    Verified
                  </label>
                </div>
                <div className="lg:col-span-2">
                  <button
                    type="submit"
                    disabled={addingMetric}
                    className="w-full py-2.5 rounded-full bg-[#D9784A] text-[#FFF8F0] hover:bg-[#54232F] text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition-colors disabled:opacity-60"
                  >
                    {addingMetric ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    ) : (
                      <Plus className="w-3.5 h-3.5" />
                    )}
                    Add Metric
                  </button>
                </div>
              </div>
            </form>
          </section>
        )}
      </main>
    </div>
  );
}
