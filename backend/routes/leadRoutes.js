const express = require('express');
const auth = require('../middleware/auth');
const {
  searchLeads,
  enrichLead,
  saveLead,
  getLeads,
  scoreLead,
  getDashboardStats,
  exportLeads,
  updateLeadNotes,
  deleteLead,
  getLeadById,
} = require('../controllers/leadController');

const router = express.Router();

router.post('/search', auth, searchLeads);
router.post('/enrich', auth, enrichLead);
router.post('/save', auth, saveLead);
router.get('/', auth, getLeads);
router.get('/dashboard', auth, getDashboardStats);
router.get('/export', auth, exportLeads);
router.get('/:leadId', auth, getLeadById);
router.post('/score', auth, scoreLead);
router.put('/:leadId/notes', auth, updateLeadNotes);
router.delete('/:leadId', auth, deleteLead);

module.exports = router;
