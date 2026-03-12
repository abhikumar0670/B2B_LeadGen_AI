const OpenAI = require('openai');

let openaiClient = null;

const getOpenAIClient = () => {
  if (!openaiClient) {
    openaiClient = new OpenAI({
      apiKey: process.env.OPENAI_API_KEY,
    });
  }
  return openaiClient;
};

const sanitizeInput = (str, maxLen = 500) => {
  if (!str) return '';
  return String(str).slice(0, maxLen).replace(/[\r\n]+/g, ' ').trim();
};

const searchCompaniesAI = async (industry, location, companySize, keywords) => {
  const openai = getOpenAIClient();

  const filters = [];
  if (industry) filters.push(`Industry: ${sanitizeInput(industry, 100)}`);
  if (location) filters.push(`Location: ${sanitizeInput(location, 100)}`);
  if (companySize) filters.push(`Company Size: ${sanitizeInput(companySize, 50)} employees`);
  if (keywords) filters.push(`Keywords/Focus: ${sanitizeInput(keywords, 200)}`);

  const prompt = `You are a B2B lead generation expert with deep knowledge of real companies worldwide. Based on the following search criteria, return a list of 10 REAL, VERIFIED companies that actually exist and match these filters.

Search Criteria:
${filters.join('\n')}

Requirements:
- Every company MUST be a real, currently operating company
- Use accurate company names as they officially appear
- Provide their actual website URLs (not made up)
- Provide realistic employee count ranges
- Provide their real headquarters location (City, Country)
- For LinkedIn, construct the URL as https://www.linkedin.com/company/ followed by the company's known LinkedIn slug (usually the lowercase company name with hyphens). If unsure, use the company name in lowercase with spaces replaced by hyphens.
- Include a mix of well-known and lesser-known companies that match the criteria
- If the search is for a specific company name, return that company first and then similar companies
- Provide ALL fields for EVERY company - do not leave any field empty

Return a JSON array of exactly 10 objects with these exact fields:
[
  {
    "companyName": "Exact official company name",
    "website": "https://actual-website.com",
    "industry": "Primary industry sector",
    "location": "City, Country",
    "employees": "Estimated range e.g. 50-200",
    "linkedin": "https://www.linkedin.com/company/company-slug",
    "description": "One-line description of what the company does",
    "foundedYear": "Year founded or approximate",
    "revenue": "Estimated annual revenue range"
  }
]

Return ONLY the JSON array, no additional text or markdown formatting.`;

  try {
    const response = await openai.chat.completions.create({
      model: 'gpt-3.5-turbo',
      messages: [{ role: 'user', content: prompt }],
      temperature: 0.7,
      max_tokens: 3000,
    });

    const content = response.choices[0].message.content.trim();
    // Try to extract JSON from response (handle markdown code blocks)
    let jsonStr = content;
    const jsonMatch = content.match(/\[\s*\{[\s\S]*\}\s*\]/);
    if (jsonMatch) jsonStr = jsonMatch[0];
    const parsed = JSON.parse(jsonStr);
    return Array.isArray(parsed) ? parsed.map(c => ({
      ...c,
      source: 'ai',
      // Ensure LinkedIn URL is always populated
      linkedin: c.linkedin && c.linkedin.startsWith('http')
        ? c.linkedin
        : `https://www.linkedin.com/company/${(c.companyName || '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')}`,
    })) : [];
  } catch (error) {
    console.error('AI Company Search error:', error.message);
    return [];
  }
};

const enrichCompany = async (companyName, website) => {
  const openai = getOpenAIClient();

  const prompt = `You are a B2B research assistant. Given a company name and website, generate enriched company information.

Company Name: ${sanitizeInput(companyName, 200)}
Website: ${sanitizeInput(website, 200)}

Return a JSON object with these exact fields:
{
  "company_description": "A 2-3 sentence description of the company",
  "industry": "The company's primary industry",
  "company_size": "Estimated number of employees (e.g., '50-200')",
  "technology_stack": ["tech1", "tech2", "tech3"],
  "recent_news": "A brief summary of any recent notable company news or developments",
  "possible_decision_makers": ["CEO", "CTO", "VP of Sales"]
}

Return ONLY the JSON object, no additional text.`;

  try {
    const response = await openai.chat.completions.create({
      model: 'gpt-3.5-turbo',
      messages: [{ role: 'user', content: prompt }],
      temperature: 0.7,
      max_tokens: 500,
    });

    const content = response.choices[0].message.content.trim();
    return JSON.parse(content);
  } catch (error) {
    console.error('AI Enrichment error:', error.message);
    // Fallback mock data if API fails
    return {
      company_description: `${companyName} is a company operating in the technology sector, providing innovative solutions to businesses worldwide.`,
      industry: 'Technology',
      company_size: '50-200',
      technology_stack: ['React', 'Node.js', 'AWS', 'Python'],
      recent_news: 'The company has been expanding its product offerings and growing its team.',
      possible_decision_makers: ['CEO', 'CTO', 'VP of Sales', 'Head of Marketing'],
    };
  }
};

const generateColdEmail = async (companyName, industry, decisionMakerRole, productDescription) => {
  const openai = getOpenAIClient();

  const prompt = `You are an expert B2B sales development representative. Generate a short personalized cold email.

Company Name: ${sanitizeInput(companyName, 200)}
Industry: ${sanitizeInput(industry, 100)}
Decision Maker Role: ${sanitizeInput(decisionMakerRole, 100)}
Product/Service Description: ${sanitizeInput(productDescription, 500)}

Write a professional, concise cold email with:
- A compelling subject line
- Personalized opening
- Value proposition
- Clear call to action
- Professional closing

Return a JSON object:
{
  "subject": "Email subject line",
  "body": "Full email body text"
}

Return ONLY the JSON object.`;

  try {
    const response = await openai.chat.completions.create({
      model: 'gpt-3.5-turbo',
      messages: [{ role: 'user', content: prompt }],
      temperature: 0.7,
      max_tokens: 500,
    });

    const content = response.choices[0].message.content.trim();
    return JSON.parse(content);
  } catch (error) {
    console.error('AI Email Generation error:', error.message);
    return {
      subject: `Helping ${companyName} drive growth with ${productDescription}`,
      body: `Hi,\n\nI noticed ${companyName} is doing great things in ${industry}. As a ${decisionMakerRole}, I imagine you're always looking for ways to improve efficiency.\n\nWe help companies like yours ${productDescription}.\n\nWould you be open to a quick 15-minute call this week to explore if this could be a fit?\n\nBest regards`,
    };
  }
};

const generateLeadScore = async (companyData) => {
  const openai = getOpenAIClient();

  const prompt = `You are a B2B sales intelligence expert. Analyze the following company and provide a realistic lead quality score from 1 to 100.

Company: ${sanitizeInput(companyData.companyName || 'Unknown', 200)}
Industry: ${sanitizeInput(companyData.industry || 'Unknown', 100)}
Employee Count: ${sanitizeInput(companyData.employees || 'Unknown', 50)}
Location: ${sanitizeInput(companyData.location || 'Unknown', 100)}
Description: ${sanitizeInput(companyData.description || 'No description available', 500)}
Website: ${sanitizeInput(companyData.website || 'Unknown', 200)}
Founded: ${sanitizeInput(companyData.foundedYear || 'Unknown', 20)}
Revenue: ${sanitizeInput(companyData.revenue || 'Unknown', 50)}

Score the lead based on these real B2B criteria:
1. **Company Size & Growth Potential** (0-20 pts): Larger companies with growth trajectories score higher
2. **Industry Demand** (0-20 pts): Industries with high demand for B2B services score higher (tech, healthcare, finance = high; niche/declining = lower)
3. **Digital Presence** (0-15 pts): Companies with established websites and LinkedIn presence indicate buying readiness
4. **Geographic Market** (0-15 pts): Companies in major business hubs or expanding markets score higher
5. **Revenue Potential** (0-15 pts): Higher revenue indicates bigger deal potential
6. **Data Completeness** (0-15 pts): More available data means better outreach capability

Return a JSON object:
{
  "score": <number 1-100>,
  "reason": "2-3 sentence explanation of the score citing specific factors",
  "breakdown": {
    "companySizeScore": <0-20>,
    "industryDemandScore": <0-20>,
    "digitalPresenceScore": <0-15>,
    "geographicScore": <0-15>,
    "revenueScore": <0-15>,
    "dataCompletenessScore": <0-15>
  }
}

Be realistic—not every lead is a 75+. Small unknown companies with little data should score 20-40. Mid-size companies 40-65. Large well-known companies 65-90.

Return ONLY the JSON object, no additional text.`;

  try {
    const response = await openai.chat.completions.create({
      model: 'gpt-3.5-turbo',
      messages: [{ role: 'user', content: prompt }],
      temperature: 0.5,
      max_tokens: 500,
    });

    const content = response.choices[0].message.content.trim();
    return JSON.parse(content);
  } catch (error) {
    console.error('AI Lead Scoring error:', error.message);
    const baseScore = 50;
    const bonus = (companyData.employees ? 10 : 0) + (companyData.website ? 10 : 0) + (companyData.industry ? 5 : 0);
    return {
      score: Math.min(baseScore + bonus, 100),
      reason: 'Score based on available company data completeness.',
    };
  }
};

module.exports = { enrichCompany, generateColdEmail, generateLeadScore, searchCompaniesAI };
