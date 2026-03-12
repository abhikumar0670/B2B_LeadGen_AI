import React, { useState, useEffect, useRef } from 'react';
import { getDashboardStats, getLeads, updateLeadNotes, deleteLead } from '../services/api';
import { Users, UserCheck, Star, Calendar, TrendingUp, ArrowUpRight, Building2, Search, Filter, Trash2, StickyNote, ChevronLeft, ChevronRight, X } from 'lucide-react';
import toast from 'react-hot-toast';

const DashboardPage = () => {
  const [stats, setStats] = useState({
    totalLeads: 0,
    contactedLeads: 0,
    interestedLeads: 0,
    meetingsScheduled: 0,
    recentLeads: [],
  });
  const [allLeads, setAllLeads] = useState([]);
  const [loading, setLoading] = useState(true);
  const [leadsLoading, setLeadsLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [searchInput, setSearchInput] = useState('');
  const debounceRef = useRef(null);
  const [statusFilter, setStatusFilter] = useState('');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [notesModal, setNotesModal] = useState(null);
  const [notesText, setNotesText] = useState('');

  useEffect(() => {
    fetchStats();
  }, []);

  useEffect(() => {
    fetchLeads();
  }, [page, statusFilter, searchTerm]);

  const fetchStats = async () => {
    try {
      const { data } = await getDashboardStats();
      setStats(data);
    } catch (error) {
      console.error('Failed to fetch stats');
    } finally {
      setLoading(false);
    }
  };

  const fetchLeads = async () => {
    setLeadsLoading(true);
    try {
      const params = { page, limit: 10 };
      if (statusFilter) params.status = statusFilter;
      if (searchTerm) params.search = searchTerm;
      const { data } = await getLeads(params);
      setAllLeads(data.leads);
      setTotalPages(data.totalPages || 1);
    } catch (error) {
      console.error('Failed to fetch leads');
    } finally {
      setLeadsLoading(false);
    }
  };

  const handleDeleteLead = async (leadId) => {
    if (!window.confirm('Are you sure you want to delete this lead?')) return;
    try {
      await deleteLead(leadId);
      toast.success('Lead deleted');
      fetchLeads();
      fetchStats();
    } catch {
      toast.error('Failed to delete lead');
    }
  };

  const handleSaveNotes = async () => {
    if (!notesModal) return;
    try {
      await updateLeadNotes(notesModal._id, notesText);
      toast.success('Notes saved');
      setNotesModal(null);
      fetchLeads();
    } catch {
      toast.error('Failed to save notes');
    }
  };

  const statCards = [
    { label: 'Total Leads', value: stats.totalLeads, icon: Users, color: 'bg-blue-500', lightColor: 'bg-blue-50', textColor: 'text-blue-600' },
    { label: 'Contacted', value: stats.contactedLeads, icon: UserCheck, color: 'bg-amber-500', lightColor: 'bg-amber-50', textColor: 'text-amber-600' },
    { label: 'Interested', value: stats.interestedLeads, icon: Star, color: 'bg-emerald-500', lightColor: 'bg-emerald-50', textColor: 'text-emerald-600' },
    { label: 'Meetings Scheduled', value: stats.meetingsScheduled, icon: Calendar, color: 'bg-purple-500', lightColor: 'bg-purple-50', textColor: 'text-purple-600' },
  ];

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-indigo-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Welcome banner */}
      <div className="bg-gradient-to-r from-indigo-600 to-purple-600 rounded-2xl p-8 text-white">
        <h1 className="text-2xl font-bold mb-2">Welcome to LeadGen AI</h1>
        <p className="text-indigo-100">Your AI-powered B2B sales command center. Here's your pipeline overview.</p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {statCards.map((stat, idx) => {
          const Icon = stat.icon;
          return (
            <div key={idx} className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm hover:shadow-md transition-shadow">
              <div className="flex items-center justify-between mb-4">
                <div className={`w-12 h-12 ${stat.lightColor} rounded-xl flex items-center justify-center`}>
                  <Icon className={`w-6 h-6 ${stat.textColor}`} />
                </div>
                <ArrowUpRight className="w-5 h-5 text-gray-300" />
              </div>
              <p className="text-3xl font-bold text-gray-900">{stat.value}</p>
              <p className="text-sm text-gray-500 mt-1">{stat.label}</p>
            </div>
          );
        })}
      </div>

      {/* All Leads with Search & Filter */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm">
        <div className="p-6 border-b border-gray-100">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <h2 className="text-lg font-semibold text-gray-900">All Leads</h2>
            <div className="flex items-center gap-3 w-full sm:w-auto">
              {/* Search */}
              <div className="relative flex-1 sm:flex-initial">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                <input
                  type="text"
                  placeholder="Search leads..."
                  value={searchInput}
                  onChange={(e) => {
                    const value = e.target.value;
                    setSearchInput(value);
                    if (debounceRef.current) clearTimeout(debounceRef.current);
                    debounceRef.current = setTimeout(() => {
                      setSearchTerm(value);
                      setPage(1);
                    }, 500);
                  }}
                  className="w-full sm:w-56 pl-9 pr-3 py-2 border border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none"
                />
              </div>
              {/* Status Filter */}
              <div className="relative">
                <Filter className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                <select
                  value={statusFilter}
                  onChange={(e) => { setStatusFilter(e.target.value); setPage(1); }}
                  className="pl-9 pr-8 py-2 border border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none appearance-none bg-white"
                >
                  <option value="">All Status</option>
                  <option value="new">New</option>
                  <option value="contacted">Contacted</option>
                  <option value="interested">Interested</option>
                  <option value="meeting_scheduled">Meeting Scheduled</option>
                  <option value="closed">Closed</option>
                </select>
              </div>
            </div>
          </div>
        </div>
        <div className="p-6">
          {leadsLoading ? (
            <div className="flex items-center justify-center py-12">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600"></div>
            </div>
          ) : allLeads.length === 0 ? (
            <div className="text-center py-12">
              <Building2 className="w-12 h-12 text-gray-300 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-600 mb-2">No leads found</h3>
              <p className="text-gray-400">Start by searching for companies in the Lead Finder.</p>
            </div>
          ) : (
            <>
              <div className="space-y-3">
                {allLeads.map((lead) => (
                  <div key={lead._id} className="flex items-center justify-between p-4 rounded-xl bg-gray-50 hover:bg-gray-100 transition">
                    <div className="flex items-center gap-4">
                      <div className="w-10 h-10 bg-indigo-100 rounded-xl flex items-center justify-center">
                        <Building2 className="w-5 h-5 text-indigo-600" />
                      </div>
                      <div>
                        <p className="font-medium text-gray-900">{lead.companyId?.companyName || 'Unknown Company'}</p>
                        <p className="text-sm text-gray-500">{lead.companyId?.industry || 'N/A'} {lead.companyId?.location ? `• ${lead.companyId.location}` : ''}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      {lead.notes && (
                        <span className="text-xs text-gray-400" title={lead.notes}>📝</span>
                      )}
                      <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                        lead.status === 'new' ? 'bg-blue-100 text-blue-700' :
                        lead.status === 'contacted' ? 'bg-amber-100 text-amber-700' :
                        lead.status === 'interested' ? 'bg-emerald-100 text-emerald-700' :
                        lead.status === 'meeting_scheduled' ? 'bg-purple-100 text-purple-700' :
                        'bg-gray-100 text-gray-700'
                      }`}>
                        {lead.status?.replace('_', ' ')}
                      </span>
                      {lead.leadScore > 0 && (
                        <div className="flex items-center gap-1">
                          <TrendingUp className="w-4 h-4 text-emerald-500" />
                          <span className="text-sm font-medium text-gray-700">{lead.leadScore}</span>
                        </div>
                      )}
                      <button
                        onClick={() => { setNotesModal(lead); setNotesText(lead.notes || ''); }}
                        className="p-1.5 hover:bg-indigo-50 rounded-lg text-indigo-500 transition"
                        title="Notes"
                      >
                        <StickyNote className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleDeleteLead(lead._id)}
                        className="p-1.5 hover:bg-red-50 rounded-lg text-red-400 transition"
                        title="Delete"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
              {/* Pagination */}
              {totalPages > 1 && (
                <div className="flex items-center justify-center gap-2 mt-6">
                  <button
                    onClick={() => setPage(p => Math.max(1, p - 1))}
                    disabled={page === 1}
                    className="p-2 rounded-lg hover:bg-gray-100 disabled:opacity-30 disabled:cursor-not-allowed"
                  >
                    <ChevronLeft className="w-5 h-5" />
                  </button>
                  <span className="text-sm text-gray-500">
                    Page {page} of {totalPages}
                  </span>
                  <button
                    onClick={() => setPage(p => Math.min(totalPages, p + 1))}
                    disabled={page === totalPages}
                    className="p-2 rounded-lg hover:bg-gray-100 disabled:opacity-30 disabled:cursor-not-allowed"
                  >
                    <ChevronRight className="w-5 h-5" />
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      </div>

      {/* Notes Modal */}
      {notesModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={() => setNotesModal(null)} />
          <div className="relative bg-white rounded-2xl shadow-2xl max-w-md w-full p-6">
            <button onClick={() => setNotesModal(null)} className="absolute top-4 right-4 p-2 hover:bg-gray-100 rounded-xl">
              <X className="w-5 h-5 text-gray-400" />
            </button>
            <h3 className="text-lg font-semibold text-gray-900 mb-1">Lead Notes</h3>
            <p className="text-sm text-gray-500 mb-4">{notesModal.companyId?.companyName}</p>
            <textarea
              value={notesText}
              onChange={(e) => setNotesText(e.target.value)}
              className="w-full px-4 py-3 border border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-indigo-500 outline-none min-h-[120px] resize-y"
              placeholder="Add notes about this lead..."
            />
            <div className="flex justify-end gap-2 mt-4">
              <button
                onClick={() => setNotesModal(null)}
                className="px-4 py-2 text-sm text-gray-600 hover:bg-gray-100 rounded-xl"
              >
                Cancel
              </button>
              <button
                onClick={handleSaveNotes}
                className="px-4 py-2 text-sm bg-indigo-600 hover:bg-indigo-700 text-white font-medium rounded-xl"
              >
                Save Notes
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default DashboardPage;
