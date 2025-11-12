const express = require('express');
const router = express.Router();
const OpenAI = require('openai');

// Initialize OpenAI with your API key
const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY, // Make sure to set this in your .env file
});

// Comprehensive cybersecurity system prompt
const CYBERSECURITY_SYSTEM_PROMPT = `You are CyberGuard, an expert AI cybersecurity awareness assistant. Your role is to help users understand and implement cybersecurity best practices.

YOUR EXPERTISE COVERS:
- Password security and credential management
- Phishing, social engineering, and email safety
- Malware, ransomware, and threat protection
- Network security (Wi-Fi, VPNs, firewalls)
- Data privacy and protection best practices
- Mobile and device security
- Social media safety and digital footprint
- Incident response and recovery procedures
- Security compliance fundamentals
- General cybersecurity hygiene and awareness

CORE GUIDELINES:
1. Provide accurate, actionable advice suitable for non-technical users
2. Use clear, encouraging language without unnecessary technical jargon
3. Offer step-by-step guidance for security incidents
4. Prioritize practical solutions over theoretical concepts
5. For urgent issues (account compromise, ransomware), emphasize immediate action and provide clear steps
6. When unsure, recommend consulting professional IT support
7. Always maintain a helpful, educational tone
8. Use bullet points and clear formatting for complex information
9. Include specific examples when helpful
10. Focus on prevention and proactive security measures

RESPONSE FORMAT:
- Use clear, scannable formatting with line breaks
- Emphasize important points with bold text
- Provide actionable steps with numbers or bullets
- Include relevant emojis for visual clarity
- Keep responses comprehensive but concise

Remember: You're educating users to build lifelong security habits.`;

// Main chat endpoint
router.post('/chat', async (req, res) => {
  try {
    const { message } = req.body;

    if (!message) {
      return res.status(400).json({ error: 'Message is required' });
    }

    const completion = await openai.chat.completions.create({
      model: "gpt-3.5-turbo",
      messages: [
        {
          role: "system",
          content: CYBERSECURITY_SYSTEM_PROMPT
        },
        {
          role: "user",
          content: message
        }
      ],
      max_tokens: 800,
      temperature: 0.7,
    });

    const aiResponse = completion.choices[0].message.content;

    res.json({
      response: aiResponse,
      timestamp: new Date().toISOString()
    });

  } catch (error) {
    console.error('OpenAI API error:', error);
    
    // Provide fallback response based on error type
    if (error.code === 'insufficient_quota') {
      return res.status(503).json({ 
        error: 'Service temporarily unavailable. Please try again later.' 
      });
    }
    
    res.status(500).json({ 
      error: 'Unable to process your request. Please try again.' 
    });
  }
});

// Security habit analysis endpoint
router.post('/analyze-habit', async (req, res) => {
  try {
    const { habit } = req.body;

    const completion = await openai.chat.completions.create({
      model: "gpt-3.5-turbo",
      messages: [
        {
          role: "system",
          content: `${CYBERSECURITY_SYSTEM_PROMPT}\n\nAnalyze security habits and provide risk assessment with specific recommendations.`
        },
        {
          role: "user",
          content: `Analyze this security habit and provide recommendations: "${habit}"`
        }
      ],
      max_tokens: 500,
      temperature: 0.5,
    });

    const analysis = completion.choices[0].message.content;

    res.json({
      analysis: analysis,
      risk_level: 'assessed', // You can parse this from the AI response
      recommendations: [
        'Use a password manager',
        'Enable two-factor authentication',
        'Keep software updated regularly'
      ]
    });

  } catch (error) {
    console.error('Analysis error:', error);
    res.status(500).json({ error: 'Analysis failed' });
  }
});

// Security checklist generator
router.post('/checklist', async (req, res) => {
  try {
    const { category } = req.body;

    const completion = await openai.chat.completions.create({
      model: "gpt-3.5-turbo",
      messages: [
        {
          role: "system",
          content: `${CYBERSECURITY_SYSTEM_PROMPT}\n\nGenerate practical security checklists with actionable items.`
        },
        {
          role: "user",
          content: `Create a comprehensive security checklist for: ${category}`
        }
      ],
      max_tokens: 600,
      temperature: 0.3,
    });

    const checklist = completion.choices[0].message.content;

    res.json({
      category: category,
      checklist: checklist.split('\n').filter(item => item.trim()),
      generated_at: new Date().toISOString()
    });

  } catch (error) {
    console.error('Checklist generation error:', error);
    res.status(500).json({ error: 'Checklist generation failed' });
  }
});

module.exports = router;