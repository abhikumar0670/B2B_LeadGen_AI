import React from 'react';
import { Link } from 'react-router-dom';
import { Rocket, Search, Sparkles, Mail, BarChart3, Kanban, ArrowRight, CheckCircle2, Zap, Shield, Globe } from 'lucide-react';

const features = [
  { icon: Search, title: 'B2B Lead Finder', desc: 'Search millions of companies by industry, location, and size to find your ideal prospects.' },
  { icon: Sparkles, title: 'AI Lead Enrichment', desc: 'Automatically enrich company data with AI-powered insights, tech stacks, and decision makers.' },
  { icon: Mail, title: 'AI Email Writer', desc: 'Generate personalized cold outreach emails that convert, powered by advanced AI.' },
  { icon: BarChart3, title: 'Lead Scoring', desc: 'AI-powered lead scoring helps you prioritize the most promising opportunities.' },
  { icon: Kanban, title: 'CRM Pipeline', desc: 'Visual Kanban board to manage your sales pipeline from lead to close.' },
  { icon: Zap, title: 'Export & Integrate', desc: 'Export leads to CSV and integrate with your existing sales workflow.' },
];

const LandingPage = () => {
  return (
    <div className="min-h-screen bg-white">
      {/* Navbar */}
      <nav className="fixed top-0 w-full bg-white/80 backdrop-blur-lg border-b border-gray-100 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center">
              <Rocket className="w-5 h-5 text-white" />
            </div>
            <span className="text-xl font-bold text-gray-900">LeadGen AI</span>
          </div>
          <div className="flex items-center gap-3">
            <Link to="/login" className="px-4 py-2 text-sm font-medium text-gray-700 hover:text-gray-900 transition">
              Log in
            </Link>
            <Link to="/signup" className="px-5 py-2.5 text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg transition shadow-sm">
              Get Started Free
            </Link>
          </div>
        </div>
      </nav>

      {/* Hero */}
      <section className="pt-32 pb-20 px-4">
        <div className="max-w-5xl mx-auto text-center">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 bg-indigo-50 rounded-full text-indigo-700 text-sm font-medium mb-6">
            <Zap className="w-4 h-4" />
            AI-Powered B2B Sales Platform
          </div>
          <h1 className="text-5xl sm:text-6xl lg:text-7xl font-extrabold text-gray-900 tracking-tight leading-tight mb-6">
            Find Leads.<br />
            <span className="bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent">Enrich with AI.</span><br />
            Close Deals.
          </h1>
          <p className="text-xl text-gray-500 max-w-2xl mx-auto mb-10 leading-relaxed">
            Discover B2B companies, enrich data with AI, generate personalized outreach,
            and manage your pipeline — all in one platform.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link
              to="/signup"
              className="px-8 py-4 bg-indigo-600 hover:bg-indigo-700 text-white text-base font-semibold rounded-xl transition shadow-lg shadow-indigo-200 flex items-center gap-2"
            >
              Start Finding Leads <ArrowRight className="w-5 h-5" />
            </Link>
            <Link
              to="/login"
              className="px-8 py-4 bg-gray-50 hover:bg-gray-100 text-gray-700 text-base font-semibold rounded-xl transition border border-gray-200"
            >
              Sign In
            </Link>
          </div>

          {/* Stats */}
          <div className="mt-16 grid grid-cols-3 gap-8 max-w-lg mx-auto">
            <div>
              <p className="text-3xl font-bold text-gray-900">10K+</p>
              <p className="text-sm text-gray-500 mt-1">Companies</p>
            </div>
            <div>
              <p className="text-3xl font-bold text-gray-900">50K+</p>
              <p className="text-sm text-gray-500 mt-1">Leads Found</p>
            </div>
            <div>
              <p className="text-3xl font-bold text-gray-900">95%</p>
              <p className="text-sm text-gray-500 mt-1">Accuracy</p>
            </div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="py-20 bg-gray-50 px-4">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl sm:text-4xl font-bold text-gray-900 mb-4">
              Everything you need to supercharge your sales
            </h2>
            <p className="text-lg text-gray-500 max-w-2xl mx-auto">
              From lead discovery to closing deals, LeadGen AI gives your sales team AI superpowers.
            </p>
          </div>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {features.map((feature, idx) => {
              const Icon = feature.icon;
              return (
                <div key={idx} className="bg-white rounded-2xl p-8 shadow-sm border border-gray-100 hover:shadow-md hover:border-indigo-100 transition-all group">
                  <div className="w-12 h-12 bg-indigo-50 rounded-xl flex items-center justify-center mb-5 group-hover:bg-indigo-100 transition">
                    <Icon className="w-6 h-6 text-indigo-600" />
                  </div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">{feature.title}</h3>
                  <p className="text-gray-500 text-sm leading-relaxed">{feature.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="py-20 px-4">
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl sm:text-4xl font-bold text-gray-900 mb-4">How it works</h2>
            <p className="text-lg text-gray-500">Three simple steps to grow your pipeline</p>
          </div>
          <div className="grid md:grid-cols-3 gap-12">
            {[
              { step: '01', title: 'Search Companies', desc: 'Search by industry, location, and company size to find your ideal B2B prospects.' },
              { step: '02', title: 'Enrich & Score', desc: 'AI enriches company data and scores leads so you know exactly who to contact.' },
              { step: '03', title: 'Engage & Close', desc: 'Generate personalized emails and manage your pipeline from lead to close.' },
            ].map((item, idx) => (
              <div key={idx} className="text-center">
                <div className="w-16 h-16 bg-indigo-600 rounded-2xl flex items-center justify-center text-white text-xl font-bold mx-auto mb-5">
                  {item.step}
                </div>
                <h3 className="text-xl font-semibold text-gray-900 mb-3">{item.title}</h3>
                <p className="text-gray-500">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Trust */}
      <section className="py-16 bg-indigo-600 px-4">
        <div className="max-w-4xl mx-auto text-center">
          <h2 className="text-3xl sm:text-4xl font-bold text-white mb-4">
            Ready to find your next customer?
          </h2>
          <p className="text-indigo-100 text-lg mb-8">
            Join thousands of sales teams using AI to close more deals.
          </p>
          <Link
            to="/signup"
            className="inline-flex items-center gap-2 px-8 py-4 bg-white text-indigo-700 font-semibold rounded-xl hover:bg-indigo-50 transition shadow-lg"
          >
            Get Started Free <ArrowRight className="w-5 h-5" />
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-12 bg-gray-900 px-4">
        <div className="max-w-6xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <Rocket className="w-5 h-5 text-indigo-400" />
            <span className="text-white font-bold">LeadGen AI</span>
          </div>
          <div className="flex items-center gap-6 text-sm text-gray-400">
            <span className="flex items-center gap-1"><Shield className="w-4 h-4" /> Secure</span>
            <span className="flex items-center gap-1"><Globe className="w-4 h-4" /> Global</span>
            <span className="flex items-center gap-1"><Zap className="w-4 h-4" /> AI Powered</span>
          </div>
          <p className="text-sm text-gray-500">&copy; 2026 LeadGen AI. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
};

export default LandingPage;
