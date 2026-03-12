import React, { useState } from 'react';
import { enrichLead, scoreLead } from '../services/api';
import toast from 'react-hot-toast';
import { Sparkles, Building2, Globe, Loader2, Code, Newspaper, Users, BarChart3, TrendingUp } from 'lucide-react';

const LeadEnrichmentPage = () => {
  const [companyName, setCompanyName] = useState('');
  const [website, setWebsite] = useState('');
  const [loading, setLoading] = useState(false);
  const [enrichData, setEnrichData] = useState(null);
  const [scoreData, setScoreData] = useState(null);
  const [scoring, setScoring] = useState(false);

  const handleEnrich = async (e) => {
    e.preventDefault();
    if (!companyName.trim()) {
      toast.error('Company name is required');
      return;
    }
    setLoading(true);
    setEnrichData(null);
    setScoreData(null);
    try {
      const { data } = await enrichLead({ companyName, website });
      setEnrichData(data.enrichedData);
      toast.success('Company enriched successfully!');
    } catch (error) {
      toast.error('Enrichment failed');
    } finally {
      setLoading(false);
    }
  };

  const handleScore = async () => {
    if (!enrichData) return;
    setScoring(true);
    try {
      const { data } = await scoreLead({
        companyData: {
          companyName,
          website,
          industry: enrichData.industry,
          employees: enrichData.company_size,
          description: enrichData.company_description,
        },
      });
      setScoreData(data);
    } catch (error) {
      toast.error('Scoring failed');
    } finally {
      setScoring(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Search Card */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
        <div className="flex items-center gap-3 mb-6">
          <div className="w-10 h-10 bg-purple-50 rounded-xl flex items-center justify-center">
            <Sparkles className="w-5 h-5 text-purple-600" />
          </div>
          <div>
            <h2 className="text-lg font-semibold text-gray-900">AI Lead Enrichment</h2>
            <p className="text-sm text-gray-500">Enter a company to get AI-powered insights</p>
          </div>
        </div>

        <form onSubmit={handleEnrich} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-600 mb-1.5">Company Name *</label>
              <div className="relative">
                <Building2 className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                <input
                  type="text"
                  value={companyName}
                  onChange={(e) => setCompanyName(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-purple-500 focus:border-transparent outline-none"
                  placeholder="e.g. Stripe"
                  required
                />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-600 mb-1.5">Website</label>
              <div className="relative">
                <Globe className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                <input
                  type="text"
                  value={website}
                  onChange={(e) => setWebsite(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-purple-500 focus:border-transparent outline-none"
                  placeholder="e.g. https://stripe.com"
                />
              </div>
            </div>
          </div>
          <button
            type="submit"
            disabled={loading}
            className="px-6 py-2.5 bg-purple-600 hover:bg-purple-700 text-white font-medium rounded-xl transition flex items-center gap-2 disabled:opacity-50"
          >
            {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
            {loading ? 'Enriching...' : 'Enrich Company'}
          </button>
        </form>
      </div>

      {/* Enriched Data Display */}
      {loading && (
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-12 text-center">
          <Loader2 className="w-10 h-10 text-purple-600 animate-spin mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-700">AI is researching this company...</h3>
          <p className="text-sm text-gray-400 mt-1">This may take a few seconds</p>
        </div>
      )}

      {enrichData && !loading && (
        <div className="space-y-4">
          {/* Description */}
          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
            <div className="flex items-center gap-3 mb-4">
              <Building2 className="w-5 h-5 text-indigo-600" />
              <h3 className="text-base font-semibold text-gray-900">Company Description</h3>
            </div>
            <p className="text-gray-600 leading-relaxed">{enrichData.company_description}</p>
          </div>

          {/* Info Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
              <div className="flex items-center gap-2 mb-2">
                <TrendingUp className="w-4 h-4 text-emerald-600" />
                <p className="text-xs font-semibold text-gray-400 uppercase">Industry</p>
              </div>
              <p className="text-lg font-semibold text-gray-800">{enrichData.industry}</p>
            </div>
            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
              <div className="flex items-center gap-2 mb-2">
                <Users className="w-4 h-4 text-blue-600" />
                <p className="text-xs font-semibold text-gray-400 uppercase">Company Size</p>
              </div>
              <p className="text-lg font-semibold text-gray-800">{enrichData.company_size} employees</p>
            </div>
          </div>

          {/* Tech Stack */}
          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
            <div className="flex items-center gap-3 mb-4">
              <Code className="w-5 h-5 text-violet-600" />
              <h3 className="text-base font-semibold text-gray-900">Technology Stack</h3>
            </div>
            <div className="flex flex-wrap gap-2">
              {enrichData.technology_stack?.map((tech, i) => (
                <span key={i} className="px-3 py-1.5 bg-violet-50 text-violet-700 text-sm font-medium rounded-xl border border-violet-100">
                  {tech}
                </span>
              ))}
            </div>
          </div>

          {/* Recent News */}
          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
            <div className="flex items-center gap-3 mb-4">
              <Newspaper className="w-5 h-5 text-amber-600" />
              <h3 className="text-base font-semibold text-gray-900">Recent News</h3>
            </div>
            <p className="text-gray-600 leading-relaxed">{enrichData.recent_news}</p>
          </div>

          {/* Decision Makers */}
          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
            <div className="flex items-center gap-3 mb-4">
              <Users className="w-5 h-5 text-teal-600" />
              <h3 className="text-base font-semibold text-gray-900">Possible Decision Makers</h3>
            </div>
            <div className="flex flex-wrap gap-2">
              {enrichData.possible_decision_makers?.map((role, i) => (
                <span key={i} className="px-3 py-1.5 bg-teal-50 text-teal-700 text-sm font-medium rounded-xl border border-teal-100">
                  {role}
                </span>
              ))}
            </div>
          </div>

          {/* Lead Score Section */}
          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-3">
                <BarChart3 className="w-5 h-5 text-amber-600" />
                <h3 className="text-base font-semibold text-gray-900">AI Lead Score</h3>
              </div>
              {!scoreData && (
                <button
                  onClick={handleScore}
                  disabled={scoring}
                  className="px-4 py-2 bg-amber-50 hover:bg-amber-100 text-amber-700 text-sm font-medium rounded-xl transition flex items-center gap-2"
                >
                  {scoring ? <Loader2 className="w-4 h-4 animate-spin" /> : <BarChart3 className="w-4 h-4" />}
                  {scoring ? 'Scoring...' : 'Calculate Score'}
                </button>
              )}
            </div>
            {scoreData ? (
              <div className="space-y-4">
                <div className="flex items-center gap-6">
                  <div className={`w-20 h-20 rounded-2xl flex items-center justify-center ${
                    scoreData.score >= 70 ? 'bg-emerald-50' :
                    scoreData.score >= 40 ? 'bg-amber-50' : 'bg-red-50'
                  }`}>
                    <span className={`text-3xl font-bold ${
                      scoreData.score >= 70 ? 'text-emerald-600' :
                      scoreData.score >= 40 ? 'text-amber-600' : 'text-red-600'
                    }`}>{scoreData.score}</span>
                  </div>
                  <div className="flex-1">
                    <p className="text-sm text-gray-500 mb-1">Score Reasoning</p>
                    <p className="text-gray-700">{scoreData.reason}</p>
                  </div>
                </div>
                {scoreData.breakdown && (
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 pt-2">
                    {Object.entries(scoreData.breakdown).map(([key, value]) => (
                      <div key={key} className="bg-gray-50 rounded-xl p-3 text-center">
                        <p className="text-xs text-gray-500 mb-1 capitalize">{key.replace(/_/g, ' ')}</p>
                        <p className={`text-lg font-bold ${
                          value >= 7 ? 'text-emerald-600' : value >= 4 ? 'text-amber-600' : 'text-red-500'
                        }`}>{value}/10</p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ) : (
              <p className="text-sm text-gray-400">Click "Calculate Score" to get an AI-powered lead score</p>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default LeadEnrichmentPage;
