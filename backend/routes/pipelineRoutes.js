const express = require('express');
const auth = require('../middleware/auth');
const { getPipeline, updatePipeline } = require('../controllers/pipelineController');

const router = express.Router();

router.get('/', auth, getPipeline);
router.post('/update', auth, updatePipeline);

module.exports = router;
