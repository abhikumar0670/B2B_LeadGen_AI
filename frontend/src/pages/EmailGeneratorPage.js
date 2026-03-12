import React, { useState } from 'react';
import { generateEmail, saveEmail, sendEmail } from '../services/api';
import toast from 'react-hot-toast';
import { Mail, Building2, Briefcase, UserCircle, FileText, Loader2, Copy, Check, Save, Edit3, Sparkles, Send, AtSign } from 'lucide-react';

const EmailGeneratorPage = () => {
  const [formData, setFormData] = useState({
    companyName: '',
    industry: '',
    decisionMakerRole: '',
    productDescription: '',
  });
  const [loading, setLoading] = useState(false);
  const [emailResult, setEmailResult] = useState(null);
  const [copied, setCopied] = useState(false);
  const [editing, setEditing] = useState(false);
  const [editedBody, setEditedBody] = useState('');
  const [editedSubject, setEditedSubject] = useState('');
  const [recipientEmail, setRecipientEmail] = useState('');
  const [savedEmailId, setSavedEmailId] = useState(null);
  const [sending, setSending] = useState(false);

  const handleGenerate = async (e) => {
    e.preventDefault();
    if (!formData.companyName || !formData.industry) {
      toast.error('Company name and industry are required');
      return;
    }
    setLoading(true);
    setEmailResult(null);
    try {
      const { data } = await generateEmail(formData);
      setEmailResult(data);
      setEditedBody(data.body);
      setEditedSubject(data.subject);
      toast.success('Email generated!');
    } catch (error) {
      toast.error('Failed to generate email');
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = () => {
    const text = `Subject: ${editing ? editedSubject : emailResult.subject}\n\n${editing ? editedBody : emailResult.body}`;
    navigator.clipboard.writeText(text);
    setCopied(true);
    toast.success('Email copied to clipboard!');
    setTimeout(() => setCopied(false), 2000);
  };

  const handleSave = async () => {
    try {
      const { data } = await saveEmail({
        generatedEmail: editing ? editedBody : emailResult.body,
        subject: editing ? editedSubject : emailResult.subject,
        companyName: formData.companyName,
        recipientEmail: recipientEmail,
      });
      setSavedEmailId(data.email._id);
      toast.success('Email saved!');
    } catch (error) {
      toast.error('Failed to save email');
    }
  };

  const handleSend = async () => {
    if (!recipientEmail) {
      toast.error('Please enter recipient email address');
      return;
    }
    // Save first if not saved
    let emailId = savedEmailId;
    if (!emailId) {
      try {
        const { data } = await saveEmail({
          generatedEmail: editing ? editedBody : emailResult.body,
          subject: editing ? editedSubject : emailResult.subject,
          companyName: formData.companyName,
          recipientEmail: recipientEmail,
        });
        emailId = data.email._id;
        setSavedEmailId(emailId);
      } catch {
        toast.error('Failed to save email before sending');
        return;
      }
    }
    setSending(true);
    try {
      await sendEmail({ emailId, recipientEmail });
      toast.success('Email sent successfully!');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to send email');
    } finally {
      setSending(false);
    }
  };

  const handleToggleEdit = () => {
    if (editing) {
      setEmailResult({ ...emailResult, subject: editedSubject, body: editedBody });
    }
    setEditing(!editing);
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Form */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
        <div className="flex items-center gap-3 mb-6">
          <div className="w-10 h-10 bg-blue-50 rounded-xl flex items-center justify-center">
            <Mail className="w-5 h-5 text-blue-600" />
          </div>
          <div>
            <h2 className="text-lg font-semibold text-gray-900">AI Email Generator</h2>
            <p className="text-sm text-gray-500">Generate personalized cold outreach emails with AI</p>
          </div>
        </div>

        <form onSubmit={handleGenerate} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-600 mb-1.5">Company Name *</label>
              <div className="relative">
                <Building2 className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                <input
                  type="text"
                  value={formData.companyName}
                  onChange={(e) => setFormData({ ...formData, companyName: e.target.value })}
                  className="w-full pl-10 pr-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
                  placeholder="e.g. Acme Corp"
                  required
                />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-600 mb-1.5">Industry *</label>
              <div className="relative">
                <Briefcase className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                <input
                  type="text"
                  value={formData.industry}
                  onChange={(e) => setFormData({ ...formData, industry: e.target.value })}
                  className="w-full pl-10 pr-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
                  placeholder="e.g. FinTech"
                  required
                />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-600 mb-1.5">Decision Maker Role</label>
              <div className="relative">
                <UserCircle className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                <input
                  type="text"
                  value={formData.decisionMakerRole}
                  onChange={(e) => setFormData({ ...formData, decisionMakerRole: e.target.value })}
                  className="w-full pl-10 pr-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
                  placeholder="e.g. VP of Sales"
                />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-600 mb-1.5">Product Description</label>
              <div className="relative">
                <FileText className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                <input
                  type="text"
                  value={formData.productDescription}
                  onChange={(e) => setFormData({ ...formData, productDescription: e.target.value })}
                  className="w-full pl-10 pr-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
                  placeholder="e.g. AI-powered analytics platform"
                />
              </div>
            </div>
          </div>
          <button
            type="submit"
            disabled={loading}
            className="px-6 py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-xl transition flex items-center gap-2 disabled:opacity-50"
          >
            {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
            {loading ? 'Generating...' : 'Generate Email'}
          </button>
        </form>
      </div>

      {/* Loading */}
      {loading && (
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-12 text-center">
          <Loader2 className="w-10 h-10 text-blue-600 animate-spin mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-700">AI is crafting your email...</h3>
          <p className="text-sm text-gray-400 mt-1">Personalizing for {formData.companyName}</p>
        </div>
      )}

      {/* Email Result */}
      {emailResult && !loading && (
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
          {/* Email Header */}
          <div className="p-6 border-b border-gray-100 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Mail className="w-5 h-5 text-blue-600" />
              <h3 className="text-base font-semibold text-gray-900">Generated Email</h3>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={handleCopy}
                className="px-3 py-2 bg-gray-50 hover:bg-gray-100 text-gray-600 text-sm font-medium rounded-xl transition flex items-center gap-2 border border-gray-200"
              >
                {copied ? <Check className="w-4 h-4 text-green-500" /> : <Copy className="w-4 h-4" />}
                {copied ? 'Copied!' : 'Copy'}
              </button>
              <button
                onClick={handleToggleEdit}
                className={`px-3 py-2 text-sm font-medium rounded-xl transition flex items-center gap-2 border ${
                  editing ? 'bg-green-50 hover:bg-green-100 text-green-600 border-green-200' : 'bg-gray-50 hover:bg-gray-100 text-gray-600 border-gray-200'
                }`}
              >
                <Edit3 className="w-4 h-4" />
                {editing ? 'Save Edit' : 'Edit'}
              </button>
              <button
                onClick={handleSave}
                className="px-3 py-2 bg-indigo-50 hover:bg-indigo-100 text-indigo-600 text-sm font-medium rounded-xl transition flex items-center gap-2 border border-indigo-200"
              >
                <Save className="w-4 h-4" />
                Save
              </button>
              <button
                onClick={handleSend}
                disabled={sending}
                className="px-3 py-2 bg-green-50 hover:bg-green-100 text-green-600 text-sm font-medium rounded-xl transition flex items-center gap-2 border border-green-200 disabled:opacity-50"
              >
                {sending ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
                {sending ? 'Sending...' : 'Send'}
              </button>
            </div>
          </div>

          {/* Email Content */}
          <div className="p-6 space-y-4">
            {/* Recipient Email */}
            <div>
              <p className="text-xs font-semibold text-gray-400 uppercase mb-1">Recipient Email</p>
              <div className="relative">
                <AtSign className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                <input
                  type="email"
                  value={recipientEmail}
                  onChange={(e) => setRecipientEmail(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 border border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-blue-500 outline-none"
                  placeholder="recipient@company.com"
                />
              </div>
            </div>
            <div>
              <p className="text-xs font-semibold text-gray-400 uppercase mb-1">Subject</p>
              {editing ? (
                <input
                  type="text"
                  value={editedSubject}
                  onChange={(e) => setEditedSubject(e.target.value)}
                  className="w-full px-4 py-2 border border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-blue-500 outline-none"
                />
              ) : (
                <p className="text-base font-semibold text-gray-800">{emailResult.subject}</p>
              )}
            </div>
            <div>
              <p className="text-xs font-semibold text-gray-400 uppercase mb-1">Body</p>
              {editing ? (
                <textarea
                  value={editedBody}
                  onChange={(e) => setEditedBody(e.target.value)}
                  className="w-full px-4 py-3 border border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-blue-500 outline-none min-h-[200px] resize-y"
                />
              ) : (
                <div className="bg-gray-50 rounded-xl p-5">
                  <p className="text-gray-700 leading-relaxed whitespace-pre-wrap">{emailResult.body}</p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default EmailGeneratorPage;
