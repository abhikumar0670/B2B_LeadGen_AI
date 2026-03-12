import React, { useState, useEffect } from 'react';
import { getEmails } from '../services/api';
import { Clock, Send, FileText, ChevronLeft, ChevronRight, CheckCircle, Loader2, Inbox, Mail, AlertCircle } from 'lucide-react';

const EmailHistoryPage = () => {
  const [emails, setEmails] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  useEffect(() => {
    fetchEmails();
  }, [page]);

  const fetchEmails = async () => {
    setLoading(true);
    try {
      const { data } = await getEmails({ page, limit: 10 });
      setEmails(data.emails);
      setTotalPages(data.totalPages || 1);
    } catch (error) {
      console.error('Failed to fetch emails');
    } finally {
      setLoading(false);
    }
  };

  const getStatusBadge = (status) => {
    const badges = {
      draft: { bg: 'bg-gray-100', text: 'text-gray-700', icon: FileText },
      sent: { bg: 'bg-emerald-100', text: 'text-emerald-700', icon: CheckCircle },
      failed: { bg: 'bg-red-100', text: 'text-red-700', icon: AlertCircle },
    };
    const badge = badges[status] || badges.draft;
    const Icon = badge.icon;
    return (
      <span className={`inline-flex items-center gap-1 px-2.5 py-1 ${badge.bg} ${badge.text} text-xs font-medium rounded-lg`}>
        <Icon className="w-3 h-3" /> {status}
      </span>
    );
  };

  if (loading && emails.length === 0) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="w-10 h-10 text-indigo-600 animate-spin" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 bg-blue-50 rounded-xl flex items-center justify-center">
          <Clock className="w-5 h-5 text-blue-600" />
        </div>
        <div>
          <h2 className="text-lg font-semibold text-gray-900">Email History</h2>
          <p className="text-sm text-gray-500">View all generated and sent emails</p>
        </div>
      </div>

      {emails.length === 0 ? (
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-12 text-center">
          <Inbox className="w-12 h-12 text-gray-300 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-600 mb-2">No emails yet</h3>
          <p className="text-gray-400">Generate your first email from the AI Email Writer page.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {emails.map((email) => (
            <div key={email._id} className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 hover:shadow-md transition">
              <div className="flex items-start justify-between mb-3">
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-1 flex-wrap">
                    <h3 className="text-sm font-semibold text-gray-900">{email.subject || 'No Subject'}</h3>
                    {getStatusBadge(email.status)}
                  </div>
                  <div className="flex items-center gap-4 text-xs text-gray-400 flex-wrap">
                    {email.companyName && (
                      <span className="flex items-center gap-1">
                        <Mail className="w-3 h-3" /> {email.companyName}
                      </span>
                    )}
                    {email.recipientEmail && (
                      <span className="flex items-center gap-1">
                        <Send className="w-3 h-3" /> {email.recipientEmail}
                      </span>
                    )}
                    <span className="flex items-center gap-1">
                      <Clock className="w-3 h-3" /> {new Date(email.createdAt).toLocaleDateString()}
                    </span>
                    {email.sentAt && (
                      <span>Sent: {new Date(email.sentAt).toLocaleDateString()}</span>
                    )}
                  </div>
                </div>
              </div>
              <div className="bg-gray-50 rounded-xl p-4 mt-3">
                <p className="text-sm text-gray-600 whitespace-pre-wrap line-clamp-3">{email.generatedEmail}</p>
              </div>
              {email.errorMessage && (
                <div className="mt-2 p-2 bg-red-50 rounded-lg">
                  <p className="text-xs text-red-600">Error: {email.errorMessage}</p>
                </div>
              )}
            </div>
          ))}

          {totalPages > 1 && (
            <div className="flex items-center justify-center gap-2 pt-4">
              <button
                onClick={() => setPage(p => Math.max(1, p - 1))}
                disabled={page === 1}
                className="p-2 rounded-lg hover:bg-gray-100 disabled:opacity-30 disabled:cursor-not-allowed"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
              <span className="text-sm text-gray-500">Page {page} of {totalPages}</span>
              <button
                onClick={() => setPage(p => Math.min(totalPages, p + 1))}
                disabled={page === totalPages}
                className="p-2 rounded-lg hover:bg-gray-100 disabled:opacity-30 disabled:cursor-not-allowed"
              >
                <ChevronRight className="w-5 h-5" />
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default EmailHistoryPage;
