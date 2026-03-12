const Company = require('../models/Company');
const Lead = require('../models/Lead');
const Pipeline = require('../models/Pipeline');
const { enrichCompany, generateLeadScore, searchCompaniesAI } = require('../services/aiService');

const escapeRegex = (str) => str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

exports.searchLeads = async (req, res) => {
  try {
    const { industry, location, companySize, keywords } = req.body;

    if (!industry && !location && !companySize && !keywords) {
      return res.status(400).json({ message: 'At least one search filter is required.' });
    }

    // First, search existing companies in our database
    const dbQuery = { userId: req.userId };
    if (industry) dbQuery.industry = { $regex: escapeRegex(industry), $options: 'i' };
    if (location) dbQuery.location = { $regex: escapeRegex(location), $options: 'i' };
    if (companySize) dbQuery.employees = { $regex: escapeRegex(companySize), $options: 'i' };

    const existingCompanies = await Company.find(dbQuery).limit(5);
    const dbResults = existingCompanies.map(c => ({
      companyName: c.companyName,
      website: c.website,
      industry: c.industry,
      location: c.location,
      employees: c.employees,
      linkedin: c.linkedin,
      source: 'database',
    }));

    // Use AI to discover new companies
    const aiResults = await searchCompaniesAI(industry, location, companySize, keywords);

    // Merge results, removing duplicates by company name
    const seen = new Set(dbResults.map(r => r.companyName.toLowerCase()));
    const uniqueAIResults = aiResults.filter(r => !seen.has(r.companyName.toLowerCase()));

    const results = [...dbResults, ...uniqueAIResults].map(r => ({
      companyName: r.companyName,
      website: r.website,
      industry: r.industry,
      location: r.location,
      employees: r.employees,
      linkedin: r.linkedin,
      description: r.description || '',
      foundedYear: r.foundedYear || '',
      revenue: r.revenue || '',
      source: r.source || 'ai',
    }));

    res.json({ results, total: results.length });
  } catch (error) {
    console.error('Search error:', error);
    res.status(500).json({ message: 'Error searching leads.' });
  }
};

exports.enrichLead = async (req, res) => {
  try {
    const { companyName, website } = req.body;

    if (!companyName) {
      return res.status(400).json({ message: 'Company name is required.' });
    }

    const enrichedData = await enrichCompany(companyName, website || '');

    // Save or update company in DB
    let company = await Company.findOne({ companyName, userId: req.userId });
    if (!company) {
      company = new Company({
        userId: req.userId,
        companyName,
        website: website || '',
        industry: enrichedData.industry,
        description: enrichedData.company_description,
        employees: enrichedData.company_size,
        technologyStack: enrichedData.technology_stack,
        recentNews: enrichedData.recent_news,
        decisionMakers: enrichedData.possible_decision_makers,
        enriched: true,
      });
    } else {
      company.industry = enrichedData.industry;
      company.description = enrichedData.company_description;
      company.employees = enrichedData.company_size;
      company.technologyStack = enrichedData.technology_stack;
      company.recentNews = enrichedData.recent_news;
      company.decisionMakers = enrichedData.possible_decision_makers;
      company.enriched = true;
    }
    await company.save();

    res.json({ enrichedData, companyId: company._id });
  } catch (error) {
    console.error('Enrichment error:', error);
    res.status(500).json({ message: 'Error enriching lead.' });
  }
};

exports.saveLead = async (req, res) => {
  try {
    const { companyName, website, industry, location, employees, linkedin, description, foundedYear, revenue } = req.body;

    let company = await Company.findOne({ companyName, userId: req.userId });
    if (!company) {
      company = new Company({
        userId: req.userId,
        companyName,
        website: website || '',
        industry: industry || '',
        location: location || '',
        employees: employees || '',
        linkedin: linkedin || '',
        description: description || '',
        foundedYear: foundedYear || '',
        revenue: revenue || '',
      });
      await company.save();
    }

    let lead = await Lead.findOne({ companyId: company._id, userId: req.userId });
    if (!lead) {
      lead = new Lead({
        userId: req.userId,
        companyId: company._id,
        status: 'new',
      });
      await lead.save();

      // Create pipeline entry
      const pipeline = new Pipeline({
        userId: req.userId,
        leadId: lead._id,
        stage: 'new_lead',
      });
      await pipeline.save();
    }

    res.json({ message: 'Lead saved successfully', lead, company });
  } catch (error) {
    console.error('Save lead error:', error);
    res.status(500).json({ message: 'Error saving lead.' });
  }
};

exports.getLeads = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 20;
    const skip = (page - 1) * limit;

    // Filter options
    const filter = { userId: req.userId };
    if (req.query.status) filter.status = req.query.status;
    if (req.query.minScore) filter.leadScore = { $gte: parseInt(req.query.minScore) };

    // Search in Company collection first for efficiency
    if (req.query.search) {
      const searchRegex = { $regex: escapeRegex(req.query.search), $options: 'i' };
      const matchingCompanies = await Company.find({
        userId: req.userId,
        $or: [
          { companyName: searchRegex },
          { industry: searchRegex },
          { location: searchRegex },
        ],
      }).select('_id');
      filter.companyId = { $in: matchingCompanies.map(c => c._id) };
    }

    const total = await Lead.countDocuments(filter);
    const leads = await Lead.find(filter)
      .populate('companyId')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);

    res.json({ leads, total, page, totalPages: Math.ceil(total / limit) });
  } catch (error) {
    console.error('Get leads error:', error);
    res.status(500).json({ message: 'Error fetching leads.' });
  }
};

exports.scoreLead = async (req, res) => {
  try {
    const { companyData } = req.body;

    if (!companyData || !companyData.companyName) {
      return res.status(400).json({ message: 'Company data is required.' });
    }

    const scoreResult = await generateLeadScore(companyData);

    // Update lead score if lead exists - verify ownership
    if (req.body.leadId) {
      const lead = await Lead.findOne({ _id: req.body.leadId, userId: req.userId });
      if (!lead) {
        return res.status(404).json({ message: 'Lead not found or access denied.' });
      }
      lead.leadScore = scoreResult.score;
      lead.scoreReason = scoreResult.reason;
      lead.scoreBreakdown = scoreResult.breakdown || {};
      await lead.save();
    }

    res.json(scoreResult);
  } catch (error) {
    console.error('Lead scoring error:', error);
    res.status(500).json({ message: 'Error scoring lead.' });
  }
};

exports.updateLeadNotes = async (req, res) => {
  try {
    const { leadId } = req.params;
    const { notes } = req.body;

    const lead = await Lead.findOne({ _id: leadId, userId: req.userId });
    if (!lead) {
      return res.status(404).json({ message: 'Lead not found or access denied.' });
    }

    lead.notes = notes || '';
    await lead.save();

    res.json({ message: 'Notes updated successfully', lead });
  } catch (error) {
    console.error('Update notes error:', error);
    res.status(500).json({ message: 'Error updating notes.' });
  }
};

exports.deleteLead = async (req, res) => {
  try {
    const { leadId } = req.params;

    const lead = await Lead.findOne({ _id: leadId, userId: req.userId });
    if (!lead) {
      return res.status(404).json({ message: 'Lead not found or access denied.' });
    }

    // Remove pipeline entry
    await Pipeline.deleteOne({ leadId: lead._id, userId: req.userId });
    await Lead.deleteOne({ _id: lead._id });

    res.json({ message: 'Lead deleted successfully' });
  } catch (error) {
    console.error('Delete lead error:', error);
    res.status(500).json({ message: 'Error deleting lead.' });
  }
};

exports.getLeadById = async (req, res) => {
  try {
    const { leadId } = req.params;

    const lead = await Lead.findOne({ _id: leadId, userId: req.userId }).populate('companyId');
    if (!lead) {
      return res.status(404).json({ message: 'Lead not found or access denied.' });
    }

    res.json({ lead });
  } catch (error) {
    console.error('Get lead error:', error);
    res.status(500).json({ message: 'Error fetching lead.' });
  }
};

exports.getDashboardStats = async (req, res) => {
  try {
    const totalLeads = await Lead.countDocuments({ userId: req.userId });
    const contactedLeads = await Lead.countDocuments({ userId: req.userId, status: 'contacted' });
    const interestedLeads = await Lead.countDocuments({ userId: req.userId, status: 'interested' });
    const meetingsScheduled = await Lead.countDocuments({ userId: req.userId, status: 'meeting_scheduled' });
    const recentLeads = await Lead.find({ userId: req.userId })
      .populate('companyId')
      .sort({ createdAt: -1 })
      .limit(5);

    res.json({
      totalLeads,
      contactedLeads,
      interestedLeads,
      meetingsScheduled,
      recentLeads,
    });
  } catch (error) {
    console.error('Dashboard stats error:', error);
    res.status(500).json({ message: 'Error fetching dashboard stats.' });
  }
};

exports.exportLeads = async (req, res) => {
  try {
    const leads = await Lead.find({ userId: req.userId }).populate('companyId');
    const { Parser } = require('json2csv');

    const data = leads.map(lead => ({
      CompanyName: lead.companyId?.companyName || '',
      Website: lead.companyId?.website || '',
      Industry: lead.companyId?.industry || '',
      Location: lead.companyId?.location || '',
      Employees: lead.companyId?.employees || '',
      DecisionMaker: lead.decisionMaker || '',
      Email: lead.email || '',
      LeadScore: lead.leadScore || 0,
      Status: lead.status || '',
    }));

    const parser = new Parser();
    const csv = parser.parse(data);

    res.header('Content-Type', 'text/csv');
    res.attachment('leads-export.csv');
    res.send(csv);
  } catch (error) {
    console.error('Export error:', error);
    res.status(500).json({ message: 'Error exporting leads.' });
  }
};
