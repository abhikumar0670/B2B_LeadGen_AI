import React, { useState } from 'react';
import { searchLeads, saveLead, enrichLead, scoreLead, exportLeads } from '../services/api';
import toast from 'react-hot-toast';
import {
  Search, Building2, Globe, MapPin, Users, Linkedin, Plus,
  Sparkles, Download, BarChart3, X, ExternalLink, Loader2,
} from 'lucide-react';

const LeadFinderPage = () => {
  const [filters, setFilters] = useState({ industry: '', location: '', companySize: '', keywords: '' });
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [enrichModal, setEnrichModal] = useState(null);
  const [enrichData, setEnrichData] = useState(null);
  const [enriching, setEnriching] = useState(false);
  const [scoreModal, setScoreModal] = useState(null);
  const [scoreData, setScoreData] = useState(null);
  const [scoring, setScoring] = useState(false);

  const handleSearch = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const { data } = await searchLeads(filters);
      setResults(data.results);
      if (data.results.length === 0) {
        toast('No companies found. Try different filters.', { icon: '🔍' });
      } else {
        toast.success(`Found ${data.results.length} companies`);
      }
    } catch (error) {
      toast.error('Search failed');
    } finally {
      setLoading(false);
    }
  };

  const handleSaveLead = async (company) => {
    try {
      await saveLead(company);
      toast.success(`${company.companyName} saved to leads!`);
    } catch (error) {
      toast.error('Failed to save lead');
    }
  };

  const handleEnrich = async (company) => {
    setEnrichModal(company);
    setEnriching(true);
    setEnrichData(null);
    try {
      const { data } = await enrichLead({ companyName: company.companyName, website: company.website });
      setEnrichData(data.enrichedData);
    } catch (error) {
      toast.error('Enrichment failed');
      setEnrichModal(null);
    } finally {
      setEnriching(false);
    }
  };

  const handleScore = async (company) => {
    setScoreModal(company);
    setScoring(true);
    setScoreData(null);
    try {
      const { data } = await scoreLead({ companyData: company });
      setScoreData(data);
    } catch (error) {
      toast.error('Scoring failed');
      setScoreModal(null);
    } finally {
      setScoring(false);
    }
  };

  const handleExport = async () => {
    try {
      const response = await exportLeads();
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', 'leads-export.csv');
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
      toast.success('Leads exported!');
    } catch (error) {
      toast.error('Export failed');
    }
  };

  return (
    <div className="space-y-6">
      {/* Search Form */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
        <div className="flex items-center gap-3 mb-6">
          <div className="w-10 h-10 bg-indigo-50 rounded-xl flex items-center justify-center">
            <Search className="w-5 h-5 text-indigo-600" />
          </div>
          <div>
            <h2 className="text-lg font-semibold text-gray-900">Find B2B Companies</h2>
            <p className="text-sm text-gray-500">Search by industry, location, and more</p>
          </div>
        </div>

        <form onSubmit={handleSearch} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-600 mb-1.5">Industry</label>
            <input
              type="text"
              value={filters.industry}
              onChange={(e) => setFilters({ ...filters, industry: e.target.value })}
              className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none"
              placeholder="e.g. Technology, FinTech"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-600 mb-1.5">Location</label>
            <input
              type="text"
              value={filters.location}
              onChange={(e) => setFilters({ ...filters, location: e.target.value })}
              className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none"
              placeholder="e.g. San Francisco, NY"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-600 mb-1.5">Company Size</label>
            <input
              type="text"
              value={filters.companySize}
              onChange={(e) => setFilters({ ...filters, companySize: e.target.value })}
              className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none"
              placeholder="e.g. 50-200"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-600 mb-1.5">Keywords</label>
            <input
              type="text"
              value={filters.keywords}
              onChange={(e) => setFilters({ ...filters, keywords: e.target.value })}
              className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none"
              placeholder="e.g. AI, Cloud"
            />
          </div>
          <div className="sm:col-span-2 lg:col-span-4 flex gap-3">
            <button
              type="submit"
              disabled={loading}
              className="px-6 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white font-medium rounded-xl transition flex items-center gap-2 disabled:opacity-50"
            >
              {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Search className="w-4 h-4" />}
              Search Companies
            </button>
            <button
              type="button"
              onClick={handleExport}
              className="px-4 py-2.5 bg-gray-50 hover:bg-gray-100 text-gray-700 font-medium rounded-xl transition flex items-center gap-2 border border-gray-200"
            >
              <Download className="w-4 h-4" />
              Export CSV
            </button>
          </div>
        </form>
      </div>

      {/* Results Table */}
      {results.length > 0 && (
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
          <div className="p-6 border-b border-gray-100">
            <h3 className="text-lg font-semibold text-gray-900">{results.length} Companies Found</h3>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="bg-gray-50">
                  <th className="text-left px-6 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">Company</th>
                  <th className="text-left px-6 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">Industry</th>
                  <th className="text-left px-6 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">Location</th>
                  <th className="text-left px-6 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">Employees</th>
                  <th className="text-left px-6 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {results.map((company, idx) => (
                  <tr key={idx} className="hover:bg-gray-50 transition">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 bg-indigo-50 rounded-lg flex items-center justify-center flex-shrink-0">
                          <Building2 className="w-4 h-4 text-indigo-600" />
                        </div>
                        <div>
                          <p className="font-medium text-gray-900 text-sm">{company.companyName}</p>
                          {company.description && (
                            <p className="text-xs text-gray-400 mt-0.5 max-w-xs truncate">{company.description}</p>
                          )}
                          <a href={company.website} target="_blank" rel="noopener noreferrer" className="text-xs text-indigo-500 hover:underline flex items-center gap-1">
                            {company.website} <ExternalLink className="w-3 h-3" />
                          </a>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <span className="px-2.5 py-1 bg-indigo-50 text-indigo-700 text-xs font-medium rounded-lg">{company.industry}</span>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-1 text-sm text-gray-600">
                        <MapPin className="w-3.5 h-3.5 text-gray-400" />
                        {company.location}
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-1 text-sm text-gray-600">
                        <Users className="w-3.5 h-3.5 text-gray-400" />
                        {company.employees}
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => handleSaveLead(company)}
                          className="p-2 hover:bg-green-50 rounded-lg text-green-600 transition" title="Save Lead"
                        >
                          <Plus className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleEnrich(company)}
                          className="p-2 hover:bg-purple-50 rounded-lg text-purple-600 transition" title="Enrich"
                        >
                          <Sparkles className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleScore(company)}
                          className="p-2 hover:bg-amber-50 rounded-lg text-amber-600 transition" title="Score"
                        >
                          <BarChart3 className="w-4 h-4" />
                        </button>
                        <a
                          href={company.linkedin && company.linkedin.startsWith('http')
                            ? company.linkedin
                            : `https://www.linkedin.com/search/results/companies/?keywords=${encodeURIComponent(company.companyName || company.name || '')}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="p-2 hover:bg-blue-50 rounded-lg text-blue-600 transition" title="LinkedIn"
                        >
                          <Linkedin className="w-4 h-4" />
                        </a>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Enrich Modal */}
      {enrichModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={() => setEnrichModal(null)} />
          <div className="relative bg-white rounded-2xl shadow-2xl max-w-lg w-full max-h-[80vh] overflow-y-auto p-8">
            <button onClick={() => setEnrichModal(null)} className="absolute top-4 right-4 p-2 hover:bg-gray-100 rounded-xl">
              <X className="w-5 h-5 text-gray-400" />
            </button>
            <div className="flex items-center gap-3 mb-6">
              <div className="w-12 h-12 bg-purple-50 rounded-xl flex items-center justify-center">
                <Sparkles className="w-6 h-6 text-purple-600" />
              </div>
              <div>
                <h3 className="text-lg font-semibold text-gray-900">Enriched Data</h3>
                <p className="text-sm text-gray-500">{enrichModal.companyName}</p>
              </div>
            </div>
            {enriching ? (
              <div className="flex flex-col items-center justify-center py-12">
                <Loader2 className="w-8 h-8 text-purple-600 animate-spin mb-4" />
                <p className="text-gray-500">AI is enriching company data...</p>
              </div>
            ) : enrichData ? (
              <div className="space-y-4">
                <div className="p-4 bg-gray-50 rounded-xl">
                  <p className="text-xs font-semibold text-gray-400 uppercase mb-1">Description</p>
                  <p className="text-sm text-gray-700">{enrichData.company_description}</p>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="p-4 bg-gray-50 rounded-xl">
                    <p className="text-xs font-semibold text-gray-400 uppercase mb-1">Industry</p>
                    <p className="text-sm text-gray-700">{enrichData.industry}</p>
                  </div>
                  <div className="p-4 bg-gray-50 rounded-xl">
                    <p className="text-xs font-semibold text-gray-400 uppercase mb-1">Company Size</p>
                    <p className="text-sm text-gray-700">{enrichData.company_size}</p>
                  </div>
                </div>
                <div className="p-4 bg-gray-50 rounded-xl">
                  <p className="text-xs font-semibold text-gray-400 uppercase mb-1">Technology Stack</p>
                  <div className="flex flex-wrap gap-2 mt-1">
                    {enrichData.technology_stack?.map((tech, i) => (
                      <span key={i} className="px-2.5 py-1 bg-indigo-100 text-indigo-700 text-xs font-medium rounded-lg">{tech}</span>
                    ))}
                  </div>
                </div>
                <div className="p-4 bg-gray-50 rounded-xl">
                  <p className="text-xs font-semibold text-gray-400 uppercase mb-1">Recent News</p>
                  <p className="text-sm text-gray-700">{enrichData.recent_news}</p>
                </div>
                <div className="p-4 bg-gray-50 rounded-xl">
                  <p className="text-xs font-semibold text-gray-400 uppercase mb-1">Decision Makers</p>
                  <div className="flex flex-wrap gap-2 mt-1">
                    {enrichData.possible_decision_makers?.map((role, i) => (
                      <span key={i} className="px-2.5 py-1 bg-emerald-100 text-emerald-700 text-xs font-medium rounded-lg">{role}</span>
                    ))}
                  </div>
                </div>
              </div>
            ) : null}
          </div>
        </div>
      )}

      {/* Score Modal */}
      {scoreModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={() => setScoreModal(null)} />
          <div className="relative bg-white rounded-2xl shadow-2xl max-w-md w-full p-8">
            <button onClick={() => setScoreModal(null)} className="absolute top-4 right-4 p-2 hover:bg-gray-100 rounded-xl">
              <X className="w-5 h-5 text-gray-400" />
            </button>
            <div className="text-center">
              <div className="w-12 h-12 bg-amber-50 rounded-xl flex items-center justify-center mx-auto mb-4">
                <BarChart3 className="w-6 h-6 text-amber-600" />
              </div>
              <h3 className="text-lg font-semibold text-gray-900 mb-1">Lead Score</h3>
              <p className="text-sm text-gray-500 mb-6">{scoreModal.companyName}</p>
              {scoring ? (
                <div className="py-8">
                  <Loader2 className="w-8 h-8 text-amber-600 animate-spin mx-auto mb-4" />
                  <p className="text-gray-500">Calculating score...</p>
                </div>
              ) : scoreData ? (
                <>
                  <div className={`inline-flex items-center justify-center w-24 h-24 rounded-full mb-4 ${
                    scoreData.score >= 70 ? 'bg-emerald-50 text-emerald-600' :
                    scoreData.score >= 40 ? 'bg-amber-50 text-amber-600' :
                    'bg-red-50 text-red-600'
                  }`}>
                    <span className="text-3xl font-bold">{scoreData.score}</span>
                  </div>
                  <p className="text-sm text-gray-600 mt-2 mb-4">{scoreData.reason}</p>
                  {scoreData.breakdown && (
                    <div className="text-left space-y-2 mt-4 p-4 bg-gray-50 rounded-xl">
                      <p className="text-xs font-semibold text-gray-400 uppercase mb-2">Score Breakdown</p>
                      {[
                        { label: 'Company Size', key: 'companySizeScore', max: 20 },
                        { label: 'Industry Demand', key: 'industryDemandScore', max: 20 },
                        { label: 'Digital Presence', key: 'digitalPresenceScore', max: 15 },
                        { label: 'Geographic Market', key: 'geographicScore', max: 15 },
                        { label: 'Revenue Potential', key: 'revenueScore', max: 15 },
                        { label: 'Data Completeness', key: 'dataCompletenessScore', max: 15 },
                      ].map(({ label, key, max }) => (
                        <div key={key} className="flex items-center justify-between">
                          <span className="text-xs text-gray-600">{label}</span>
                          <div className="flex items-center gap-2">
                            <div className="w-20 h-1.5 bg-gray-200 rounded-full overflow-hidden">
                              <div className="h-full bg-indigo-500 rounded-full" style={{ width: `${((scoreData.breakdown[key] || 0) / max) * 100}%` }} />
                            </div>
                            <span className="text-xs font-medium text-gray-700 w-8 text-right">{scoreData.breakdown[key] || 0}/{max}</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </>
              ) : null}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default LeadFinderPage;
