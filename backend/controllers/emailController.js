const Email = require('../models/Email');
const nodemailer = require('nodemailer');
const { generateColdEmail } = require('../services/aiService');

const getTransporter = () => {
  if (!process.env.SMTP_HOST || !process.env.SMTP_USER || !process.env.SMTP_PASS) {
    return null;
  }
  return nodemailer.createTransport({
    service: 'gmail',
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS,
    },
    tls: {
      rejectUnauthorized: false,
    },
  });
};

exports.generateEmail = async (req, res) => {
  try {
    const { companyName, industry, decisionMakerRole, productDescription } = req.body;

    if (!companyName || !industry) {
      return res.status(400).json({ message: 'Company name and industry are required.' });
    }

    const emailResult = await generateColdEmail(
      companyName,
      industry,
      decisionMakerRole || 'Decision Maker',
      productDescription || 'our innovative solution'
    );

    res.json(emailResult);
  } catch (error) {
    console.error('Email generation error:', error);
    res.status(500).json({ message: 'Error generating email.' });
  }
};

exports.saveEmail = async (req, res) => {
  try {
    const { leadId, generatedEmail, subject, companyName, recipientEmail } = req.body;

    const email = new Email({
      userId: req.userId,
      leadId: leadId || null,
      companyName: companyName || '',
      recipientEmail: recipientEmail || '',
      generatedEmail,
      subject: subject || '',
      status: 'draft',
    });

    await email.save();
    res.json({ message: 'Email saved successfully', email });
  } catch (error) {
    console.error('Save email error:', error);
    res.status(500).json({ message: 'Error saving email.' });
  }
};

exports.sendEmail = async (req, res) => {
  try {
    const { emailId, recipientEmail } = req.body;

    if (!recipientEmail) {
      return res.status(400).json({ message: 'Recipient email is required.' });
    }

    // Find the email and verify ownership
    const email = await Email.findOne({ _id: emailId, userId: req.userId });
    if (!email) {
      return res.status(404).json({ message: 'Email not found.' });
    }

    const transporter = getTransporter();
    if (!transporter) {
      return res.status(400).json({
        message: 'Email sending is not configured. Please set SMTP_HOST, SMTP_USER, and SMTP_PASS in environment variables.',
      });
    }

    await transporter.sendMail({
      from: `"LeadGen AI" <${process.env.SMTP_FROM || process.env.SMTP_USER}>`,
      to: recipientEmail,
      subject: email.subject,
      text: email.generatedEmail,
    });

    email.status = 'sent';
    email.sentAt = new Date();
    email.recipientEmail = recipientEmail;
    await email.save();

    res.json({ message: 'Email sent successfully!', email });
  } catch (error) {
    console.error('Send email error:', error);

    // Update email status to failed if it exists
    if (req.body.emailId) {
      await Email.findOneAndUpdate(
        { _id: req.body.emailId, userId: req.userId },
        { status: 'failed', errorMessage: error.message }
      );
    }

    res.status(500).json({ message: 'Failed to send email. Please check your SMTP settings.' });
  }
};

exports.getEmails = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 20;
    const skip = (page - 1) * limit;

    const total = await Email.countDocuments({ userId: req.userId });
    const emails = await Email.find({ userId: req.userId })
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);

    res.json({ emails, total, page, totalPages: Math.ceil(total / limit) });
  } catch (error) {
    console.error('Get emails error:', error);
    res.status(500).json({ message: 'Error fetching emails.' });
  }
};
