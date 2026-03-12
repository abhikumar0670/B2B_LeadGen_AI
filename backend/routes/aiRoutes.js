const express = require('express');
const auth = require('../middleware/auth');
const { generateEmail, saveEmail, getEmails, sendEmail } = require('../controllers/emailController');

const router = express.Router();

router.post('/generate-email', auth, generateEmail);
router.post('/save', auth, saveEmail);
router.post('/send', auth, sendEmail);
router.get('/', auth, getEmails);

module.exports = router;
