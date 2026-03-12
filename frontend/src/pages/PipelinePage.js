import React, { useState, useEffect } from 'react';
import { getPipeline, updatePipeline } from '../services/api';
import toast from 'react-hot-toast';
import {
  Kanban, Building2, ArrowRight, ChevronRight,
  Loader2, GripVertical, Inbox,
} from 'lucide-react';

const STAGES = [
  { key: 'new_lead', label: 'New Lead', color: 'bg-blue-500', lightColor: 'bg-blue-50', textColor: 'text-blue-700', borderColor: 'border-blue-200' },
  { key: 'contacted', label: 'Contacted', color: 'bg-amber-500', lightColor: 'bg-amber-50', textColor: 'text-amber-700', borderColor: 'border-amber-200' },
  { key: 'interested', label: 'Interested', color: 'bg-emerald-500', lightColor: 'bg-emerald-50', textColor: 'text-emerald-700', borderColor: 'border-emerald-200' },
  { key: 'meeting_scheduled', label: 'Meeting Scheduled', color: 'bg-purple-500', lightColor: 'bg-purple-50', textColor: 'text-purple-700', borderColor: 'border-purple-200' },
  { key: 'closed', label: 'Closed', color: 'bg-gray-500', lightColor: 'bg-gray-50', textColor: 'text-gray-700', borderColor: 'border-gray-200' },
];

const PipelinePage = () => {
  const [pipeline, setPipeline] = useState({
    new_lead: [],
    contacted: [],
    interested: [],
    meeting_scheduled: [],
    closed: [],
  });
  const [loading, setLoading] = useState(true);
  const [draggedItem, setDraggedItem] = useState(null);

  useEffect(() => {
    fetchPipeline();
  }, []);

  const fetchPipeline = async () => {
    try {
      const { data } = await getPipeline();
      setPipeline(data.pipeline);
    } catch (error) {
      console.error('Failed to fetch pipeline');
    } finally {
      setLoading(false);
    }
  };

  const handleMoveStage = async (leadId, currentStage, direction) => {
    const stageKeys = STAGES.map(s => s.key);
    const currentIdx = stageKeys.indexOf(currentStage);
    const newIdx = direction === 'forward' ? currentIdx + 1 : currentIdx - 1;

    if (newIdx < 0 || newIdx >= stageKeys.length) return;

    const newStage = stageKeys[newIdx];

    try {
      await updatePipeline({ leadId, stage: newStage });
      toast.success(`Moved to ${STAGES[newIdx].label}`);
      fetchPipeline();
    } catch (error) {
      toast.error('Failed to update stage');
    }
  };

  const handleDragStart = (e, item, stage) => {
    setDraggedItem({ item, stage });
    e.dataTransfer.effectAllowed = 'move';
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
  };

  const handleDrop = async (e, targetStage) => {
    e.preventDefault();
    if (!draggedItem || draggedItem.stage === targetStage) {
      setDraggedItem(null);
      return;
    }

    const leadId = draggedItem.item.leadId?._id || draggedItem.item.leadId;

    try {
      await updatePipeline({ leadId, stage: targetStage });
      toast.success(`Moved to ${STAGES.find(s => s.key === targetStage)?.label}`);
      fetchPipeline();
    } catch (error) {
      toast.error('Failed to move lead');
    }
    setDraggedItem(null);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="w-10 h-10 text-indigo-600 animate-spin" />
      </div>
    );
  }

  const totalLeads = Object.values(pipeline).reduce((sum, arr) => sum + arr.length, 0);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-indigo-50 rounded-xl flex items-center justify-center">
            <Kanban className="w-5 h-5 text-indigo-600" />
          </div>
          <div>
            <h2 className="text-lg font-semibold text-gray-900">Sales Pipeline</h2>
            <p className="text-sm text-gray-500">{totalLeads} leads across {STAGES.length} stages</p>
          </div>
        </div>
      </div>

      {/* Pipeline Flow Indicator */}
      <div className="flex items-center gap-2 overflow-x-auto pb-2">
        {STAGES.map((stage, idx) => (
          <React.Fragment key={stage.key}>
            <div className={`flex items-center gap-2 px-3 py-1.5 ${stage.lightColor} rounded-lg flex-shrink-0`}>
              <div className={`w-2 h-2 rounded-full ${stage.color}`}></div>
              <span className={`text-xs font-medium ${stage.textColor}`}>{stage.label}</span>
              <span className={`text-xs font-bold ${stage.textColor}`}>({pipeline[stage.key]?.length || 0})</span>
            </div>
            {idx < STAGES.length - 1 && <ChevronRight className="w-4 h-4 text-gray-300 flex-shrink-0" />}
          </React.Fragment>
        ))}
      </div>

      {/* Kanban Board */}
      <div className="flex flex-col lg:flex-row gap-4 overflow-x-auto pb-4" style={{ minHeight: '60vh' }}>
        {STAGES.map((stage) => (
          <div
            key={stage.key}
            className={`flex-shrink-0 w-full lg:w-72 bg-gray-50 rounded-2xl border ${stage.borderColor} flex flex-col`}
            onDragOver={handleDragOver}
            onDrop={(e) => handleDrop(e, stage.key)}
          >
            {/* Column Header */}
            <div className="p-4 border-b border-gray-100">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className={`w-3 h-3 rounded-full ${stage.color}`}></div>
                  <h3 className="text-sm font-semibold text-gray-700">{stage.label}</h3>
                </div>
                <span className={`px-2 py-0.5 ${stage.lightColor} ${stage.textColor} text-xs font-bold rounded-full`}>
                  {pipeline[stage.key]?.length || 0}
                </span>
              </div>
            </div>

            {/* Cards */}
            <div className="flex-1 p-3 space-y-3 overflow-y-auto lg:max-h-[60vh]">
              {pipeline[stage.key]?.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-8 text-center">
                  <Inbox className="w-8 h-8 text-gray-300 mb-2" />
                  <p className="text-xs text-gray-400">No leads in this stage</p>
                </div>
              ) : (
                pipeline[stage.key]?.map((item, idx) => {
                  const company = item.leadId?.companyId;
                  const lead = item.leadId;
                  const stageIdx = STAGES.findIndex(s => s.key === stage.key);

                  return (
                    <div
                      key={item._id || idx}
                      draggable
                      onDragStart={(e) => handleDragStart(e, item, stage.key)}
                      className="bg-white rounded-xl p-4 border border-gray-100 shadow-sm hover:shadow-md transition-shadow cursor-grab active:cursor-grabbing group"
                    >
                      <div className="flex items-start justify-between mb-3">
                        <div className="flex items-center gap-2">
                          <div className="w-8 h-8 bg-indigo-50 rounded-lg flex items-center justify-center flex-shrink-0">
                            <Building2 className="w-4 h-4 text-indigo-600" />
                          </div>
                          <div>
                            <p className="text-sm font-semibold text-gray-900 leading-tight">
                              {company?.companyName || 'Unknown'}
                            </p>
                            <p className="text-xs text-gray-400">{company?.industry || 'N/A'}</p>
                          </div>
                        </div>
                        <GripVertical className="w-4 h-4 text-gray-300 opacity-0 group-hover:opacity-100 transition" />
                      </div>

                      {company?.location && (
                        <p className="text-xs text-gray-500 mb-2">{company.location}</p>
                      )}

                      {lead?.leadScore > 0 && (
                        <div className="mb-3">
                          <div className="flex items-center justify-between text-xs mb-1">
                            <span className="text-gray-400">Lead Score</span>
                            <span className={`font-bold ${lead.leadScore >= 70 ? 'text-emerald-600' : lead.leadScore >= 40 ? 'text-amber-600' : 'text-red-500'}`}>
                              {lead.leadScore}/100
                            </span>
                          </div>
                          <div className="w-full bg-gray-100 rounded-full h-1.5">
                            <div
                              className={`h-1.5 rounded-full ${lead.leadScore >= 70 ? 'bg-emerald-500' : lead.leadScore >= 40 ? 'bg-amber-500' : 'bg-red-500'}`}
                              style={{ width: `${lead.leadScore}%` }}
                            ></div>
                          </div>
                        </div>
                      )}

                      {/* Stage Navigation */}
                      <div className="flex items-center gap-2 pt-2 border-t border-gray-50">
                        {stageIdx > 0 && (
                          <button
                            onClick={() => handleMoveStage(lead?._id, stage.key, 'backward')}
                            className="flex-1 py-1.5 text-xs font-medium text-gray-500 hover:text-gray-700 hover:bg-gray-50 rounded-lg transition flex items-center justify-center gap-1"
                          >
                            <ArrowRight className="w-3 h-3 rotate-180" /> Back
                          </button>
                        )}
                        {stageIdx < STAGES.length - 1 && (
                          <button
                            onClick={() => handleMoveStage(lead?._id, stage.key, 'forward')}
                            className="flex-1 py-1.5 text-xs font-medium text-indigo-600 hover:text-indigo-700 hover:bg-indigo-50 rounded-lg transition flex items-center justify-center gap-1"
                          >
                            Move <ArrowRight className="w-3 h-3" />
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default PipelinePage;
