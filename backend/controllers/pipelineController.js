const Pipeline = require('../models/Pipeline');
const Lead = require('../models/Lead');

exports.getPipeline = async (req, res) => {
  try {
    const pipelines = await Pipeline.find({ userId: req.userId })
      .populate({
        path: 'leadId',
        populate: { path: 'companyId' },
      })
      .sort({ updatedAt: -1 });

    // Group by stage
    const stages = {
      new_lead: [],
      contacted: [],
      interested: [],
      meeting_scheduled: [],
      closed: [],
    };

    pipelines.forEach(p => {
      if (stages[p.stage]) {
        stages[p.stage].push(p);
      }
    });

    res.json({ pipeline: stages });
  } catch (error) {
    console.error('Pipeline error:', error);
    res.status(500).json({ message: 'Error fetching pipeline.' });
  }
};

exports.updatePipeline = async (req, res) => {
  try {
    const { leadId, stage } = req.body;

    if (!leadId || !stage) {
      return res.status(400).json({ message: 'Lead ID and stage are required.' });
    }

    const validStages = ['new_lead', 'contacted', 'interested', 'meeting_scheduled', 'closed'];
    if (!validStages.includes(stage)) {
      return res.status(400).json({ message: 'Invalid stage.' });
    }

    // Verify lead ownership
    const lead = await Lead.findOne({ _id: leadId, userId: req.userId });
    if (!lead) {
      return res.status(404).json({ message: 'Lead not found or access denied.' });
    }

    let pipeline = await Pipeline.findOne({ leadId, userId: req.userId });
    if (!pipeline) {
      pipeline = new Pipeline({
        userId: req.userId,
        leadId,
        stage,
      });
    } else {
      pipeline.stage = stage;
      pipeline.updatedAt = Date.now();
    }

    await pipeline.save();

    // Also update the lead status
    const statusMap = {
      new_lead: 'new',
      contacted: 'contacted',
      interested: 'interested',
      meeting_scheduled: 'meeting_scheduled',
      closed: 'closed',
    };
    lead.status = statusMap[stage];
    await lead.save();

    res.json({ message: 'Pipeline updated', pipeline });
  } catch (error) {
    console.error('Update pipeline error:', error);
    res.status(500).json({ message: 'Error updating pipeline.' });
  }
};
