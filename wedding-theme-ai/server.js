const express = require('express');
const multer = require('multer');
const path = require('path');
const dotenv = require('dotenv');
const { GoogleGenAI, Type } = require('@google/genai');

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;
const publicDir = path.join(__dirname, 'public');
const allowedMimeTypes = ['image/jpeg', 'image/png', 'image/webp'];
const requiredThemeFields = [
  'primary',
  'secondary',
  'background',
  'surface',
  'text',
  'accent',
  'style',
  'headingFontStyle',
  'bodyFontStyle',
  'decoration',
  'borderStyle',
  'mood'
];

const themeSchema = {
  type: Type.OBJECT,
  properties: {
    primary: { type: Type.STRING },
    secondary: { type: Type.STRING },
    background: { type: Type.STRING },
    surface: { type: Type.STRING },
    text: { type: Type.STRING },
    accent: { type: Type.STRING },
    style: { type: Type.STRING },
    headingFontStyle: { type: Type.STRING },
    bodyFontStyle: { type: Type.STRING },
    decoration: { type: Type.STRING },
    borderStyle: { type: Type.STRING },
    mood: { type: Type.STRING }
  },
  required: requiredThemeFields,
  additionalProperties: false
};

const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 10 * 1024 * 1024
  },
  fileFilter: (req, file, cb) => {
    if (!allowedMimeTypes.includes(file.mimetype)) {
      return cb(new Error('Invalid image type'));
    }

    cb(null, true);
  }
});

const apiKey = process.env.GEMINI_API_KEY;
const geminiModel = process.env.GEMINI_MODEL || 'gemini-2.5-flash';
const client = apiKey ? new GoogleGenAI({ apiKey }) : null;

function isValidHexColor(value) {
  return typeof value === 'string' && /^#([0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/.test(value.trim());
}

function validateTheme(theme) {
  if (!theme || typeof theme !== 'object' || Array.isArray(theme)) {
    throw new Error('The AI returned an invalid theme. Please try again.');
  }

  for (const field of requiredThemeFields) {
    if (!(field in theme) || theme[field] == null || String(theme[field]).trim() === '') {
      throw new Error(`Invalid theme JSON: missing "${field}".`);
    }
  }

  for (const colorField of ['primary', 'secondary', 'background', 'surface', 'text', 'accent']) {
    if (!isValidHexColor(theme[colorField])) {
      throw new Error(`Invalid theme JSON: "${colorField}" must be a valid hex color.`);
    }
  }
}

function extractJsonFromText(rawText) {
  if (!rawText || typeof rawText !== 'string') {
    return null;
  }

  const trimmed = rawText.trim();
  const start = trimmed.indexOf('{');
  const end = trimmed.lastIndexOf('}');

  if (start >= 0 && end > start) {
    return trimmed.slice(start, end + 1);
  }

  return trimmed;
}

async function analyzeImageWithGemini(imageFile) {
  if (!client) {
    throw new Error('GEMINI_API_KEY missing');
  }

  const prompt = `You are a professional wedding invitation art director and UI/UX theme designer.

Your task is to analyze the uploaded wedding invitation image and return ONLY a JSON object describing the website theme.

Important rules:
- Do not generate HTML, CSS, JavaScript, SVG, or website code.
- Produce only Theme JSON.
- Use actual visual colors from the card when possible.
- Use HEX colors.
- Return the following conceptual fields exactly:
  primary, secondary, background, surface, text, accent, style, headingFontStyle, bodyFontStyle, decoration, borderStyle, mood
- Focus on the wedding design language rather than the actual invitation text.
- Choose one dominant style from: royal, luxury, minimal, floral, traditional, modern, islamic, pastel, dark-luxury.
- Return descriptive typography values like Elegant Serif, Classic Serif, Luxury Serif, Modern Sans, Traditional Calligraphy.
- Return decoration values like Floral, Gold Ornament, Islamic Geometry, Paisley, Minimal Line, Traditional Ornament, None.
- Return borderStyle values like Ornamental, Gold, Floral, Thin, Double, Minimal, None.
- Return mood values like Elegant and Traditional, Luxury and Royal, Soft and Romantic, Modern and Minimal, Dark and Premium.

Return valid JSON with no markdown fences.`;

  const baseContent = {
    model: geminiModel,
    contents: [
      {
        role: 'user',
        parts: [
          { text: prompt },
          {
            inlineData: {
              mimeType: imageFile.mimetype,
              data: imageFile.buffer.toString('base64')
            }
          }
        ]
      }
    ],
    config: {
      responseMimeType: 'application/json'
    }
  };

  let response;

  try {
    response = await client.models.generateContent({
      ...baseContent,
      config: {
        ...baseContent.config,
        responseSchema: themeSchema
      }
    });
  } catch (schemaError) {
    response = await client.models.generateContent(baseContent);
  }

  const rawText = response?.text || response?.candidates?.[0]?.content?.parts?.map((part) => part.text || '').join('') || '';
  const jsonText = extractJsonFromText(rawText);

  if (!jsonText) {
    throw new Error('The AI returned an invalid theme. Please try again.');
  }

  const parsedTheme = JSON.parse(jsonText);
  validateTheme(parsedTheme);

  return parsedTheme;
}

app.use(express.json({ limit: '1mb' }));

app.use(express.static(publicDir));

app.get('/', (req, res) => {
  res.sendFile(path.join(publicDir, 'index.html'));
});

app.post('/api/analyze-theme', upload.single('image'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ success: false, error: 'Please select a wedding card first.' });
    }

    if (!allowedMimeTypes.includes(req.file.mimetype)) {
      return res.status(400).json({ success: false, error: 'Please upload a JPG, PNG, JPEG, or WEBP image.' });
    }

    if (req.file.size > 10 * 1024 * 1024) {
      return res.status(400).json({ success: false, error: 'The selected image is too large. Please upload an image under 10 MB.' });
    }

    const theme = await analyzeImageWithGemini(req.file);

    return res.json({
      success: true,
      theme
    });
  } catch (error) {
    const message = error && error.message ? error.message : 'AI analysis failed. Please try again.';
    console.error('Gemini analysis failed:', message);

    if (message.includes('GEMINI_API_KEY')) {
      return res.status(500).json({ success: false, error: 'AI analysis failed. Please try again.' });
    }

    if (message.includes('The AI returned an invalid theme')) {
      return res.status(422).json({ success: false, error: 'The AI returned an invalid theme. Please try again.' });
    }

    return res.status(500).json({ success: false, error: 'AI analysis failed. Please try again.' });
  }
});

app.use((error, req, res, next) => {
  if (error instanceof multer.MulterError) {
    return res.status(400).json({ success: false, error: 'The selected file could not be processed. Please try another image.' });
  }

  if (error && error.message === 'Invalid image type') {
    return res.status(400).json({ success: false, error: 'Please upload a JPG, PNG, JPEG, or WEBP image.' });
  }

  console.error('Unhandled server error:', error);
  return res.status(500).json({ success: false, error: 'AI analysis failed. Please try again.' });
});

app.listen(PORT, () => {
  console.log(`Wedding Theme AI server is running at http://localhost:${PORT}`);
});
