const defaultTheme = {
  primary: '#7B1E2B',
  secondary: '#D4AF37',
  background: '#FFF8ED',
  surface: '#F4E7D0',
  text: '#351C1C',
  accent: '#C9A227',
  style: 'Royal',
  headingFontStyle: 'Elegant Serif',
  bodyFontStyle: 'Classic Serif',
  decoration: 'Floral Gold',
  borderStyle: 'Ornamental',
  mood: 'Elegant and Traditional'
};

const demoThemes = {
  royal: {
    primary: '#7B1E2B',
    secondary: '#D4AF37',
    background: '#FFF8ED',
    surface: '#F4E7D0',
    text: '#351C1C',
    accent: '#C9A227',
    style: 'Royal',
    headingFontStyle: 'Elegant Serif',
    bodyFontStyle: 'Classic Serif',
    decoration: 'Floral Gold',
    borderStyle: 'Ornamental',
    mood: 'Elegant and Traditional'
  },
  floral: {
    primary: '#9A4E75',
    secondary: '#F1C9D5',
    background: '#FFF9F7',
    surface: '#FDECF3',
    text: '#4C2C39',
    accent: '#D98DA6',
    style: 'Floral',
    headingFontStyle: 'Luxury Serif',
    bodyFontStyle: 'Modern Sans',
    decoration: 'Floral',
    borderStyle: 'Rounded',
    mood: 'Soft and Romantic'
  },
  minimal: {
    primary: '#2D2D2D',
    secondary: '#D8D2C8',
    background: '#F7F4F0',
    surface: '#F1EFE9',
    text: '#2B2B2B',
    accent: '#A8A09A',
    style: 'Minimal',
    headingFontStyle: 'Modern Sans',
    bodyFontStyle: 'Modern Sans',
    decoration: 'Minimal',
    borderStyle: 'Thin',
    mood: 'Clean and Refined'
  },
  'dark-luxury': {
    primary: '#D4AF37',
    secondary: '#F2D77F',
    background: '#0B0B0D',
    surface: '#17171A',
    text: '#F4EFE7',
    accent: '#D4AF37',
    style: 'Dark Luxury',
    headingFontStyle: 'Luxury Serif',
    bodyFontStyle: 'Modern Sans',
    decoration: 'Gold Divider',
    borderStyle: 'Bold',
    mood: 'Premium and Dramatic'
  }
};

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

const fontMap = {
  'Elegant Serif': 'Cormorant Garamond',
  'Classic Serif': 'Lora',
  'Modern Sans': 'Montserrat',
  'Luxury Serif': 'Playfair Display',
  'Minimal Sans': 'Inter',
  'Traditional Serif': 'Cormorant Garamond',
  'Traditional Calligraphy': 'Cormorant Garamond'
};

const styleMap = {
  royal: 'royal',
  luxury: 'luxury',
  minimal: 'minimal',
  floral: 'floral',
  traditional: 'traditional',
  modern: 'modern',
  islamic: 'islamic',
  pastel: 'pastel',
  'dark luxury': 'dark-luxury',
  'dark-luxury': 'dark-luxury',
  'royal luxury': 'royal',
  'luxury royal': 'royal'
};

const themeJsonInput = document.getElementById('themeJsonInput');
const statusMessage = document.getElementById('statusMessage');
const weddingPreview = document.getElementById('weddingPreview');
const imagePreview = document.getElementById('imagePreview');
const imagePreviewWrap = document.getElementById('imagePreviewWrap');
const cardUpload = document.getElementById('cardUpload');
const analyzeButton = document.getElementById('analyzeThemeButton');
const regenerateButton = document.getElementById('regenerateThemeButton');
const summaryPanel = document.getElementById('summaryPanel');
const summaryStyle = document.getElementById('summaryStyle');
const summaryPrimaryValue = document.getElementById('summaryPrimaryValue');
const summarySecondaryValue = document.getElementById('summarySecondaryValue');
const summaryMood = document.getElementById('summaryMood');
const summaryPrimarySwatch = document.getElementById('summaryPrimarySwatch');
const summarySecondarySwatch = document.getElementById('summarySecondarySwatch');

let selectedFile = null;

function showStatus(message, type = 'info') {
  statusMessage.textContent = message;
  statusMessage.className = `status-message ${type}`;
}

function setJsonInput(value) {
  themeJsonInput.value = value;
}

function getSafeThemeJson(theme) {
  return JSON.stringify(theme, null, 2);
}

function isValidHexColor(value) {
  return typeof value === 'string' && /^#([0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/.test(value.trim());
}

function normalizeStyleName(rawValue) {
  if (!rawValue || typeof rawValue !== 'string') {
    return 'royal';
  }

  const cleaned = rawValue.trim().toLowerCase();
  return styleMap[cleaned] || 'royal';
}

function getFontFamily(fontStyle) {
  if (!fontStyle || typeof fontStyle !== 'string') {
    return 'Cormorant Garamond';
  }

  return fontMap[fontStyle.trim()] || 'Cormorant Garamond';
}

function validateTheme(theme) {
  if (!theme || typeof theme !== 'object' || Array.isArray(theme)) {
    throw new Error('Invalid theme JSON: theme must be an object.');
  }

  for (const field of requiredThemeFields) {
    if (!(field in theme) || theme[field] === undefined || theme[field] === null || String(theme[field]).trim() === '') {
      throw new Error(`Invalid theme JSON: missing "${field}".`);
    }
  }

  for (const colorField of ['primary', 'secondary', 'background', 'surface', 'text', 'accent']) {
    if (!isValidHexColor(theme[colorField])) {
      throw new Error(`Invalid theme JSON: "${colorField}" must be a valid hex color.`);
    }
  }
}

function updateSummary(theme) {
  if (!theme) {
    summaryPanel.classList.add('hidden');
    return;
  }

  summaryPanel.classList.remove('hidden');
  summaryStyle.textContent = theme.style || '—';
  summaryPrimaryValue.textContent = theme.primary || '—';
  summarySecondaryValue.textContent = theme.secondary || '—';
  summaryMood.textContent = theme.mood || '—';
  summaryPrimarySwatch.style.background = theme.primary || '#000';
  summarySecondarySwatch.style.background = theme.secondary || '#000';
}

function applyTheme(theme) {
  validateTheme(theme);

  const headingFont = getFontFamily(theme.headingFontStyle);
  const bodyFont = getFontFamily(theme.bodyFontStyle);
  const styleName = normalizeStyleName(theme.style);

  document.documentElement.style.setProperty('--primary', theme.primary);
  document.documentElement.style.setProperty('--secondary', theme.secondary);
  document.documentElement.style.setProperty('--background', theme.background);
  document.documentElement.style.setProperty('--surface', theme.surface);
  document.documentElement.style.setProperty('--text', theme.text);
  document.documentElement.style.setProperty('--accent', theme.accent);
  document.documentElement.style.setProperty('--heading-font', `${headingFont}, serif`);
  document.documentElement.style.setProperty('--body-font', `${bodyFont}, sans-serif`);

  weddingPreview.setAttribute('data-style', styleName);

  if (theme.decoration) {
    weddingPreview.dataset.decoration = String(theme.decoration).trim();
  }

  if (theme.borderStyle) {
    weddingPreview.dataset.borderStyle = String(theme.borderStyle).trim();
  }

  if (theme.mood) {
    weddingPreview.dataset.mood = String(theme.mood).trim();
  }

  const previewStyles = {
    '--primary': theme.primary,
    '--secondary': theme.secondary,
    '--background': theme.background,
    '--surface': theme.surface,
    '--text': theme.text,
    '--accent': theme.accent,
    '--heading-font': `${headingFont}, serif`,
    '--body-font': `${bodyFont}, sans-serif`
  };

  Object.entries(previewStyles).forEach(([key, value]) => {
    weddingPreview.style.setProperty(key, value);
  });

  setJsonInput(getSafeThemeJson(theme));
  updateSummary(theme);
  showStatus('Theme applied successfully.', 'success');
}

function applyThemeFromJson() {
  const rawValue = themeJsonInput.value.trim();

  if (!rawValue) {
    showStatus('Invalid theme JSON: empty input.', 'error');
    return;
  }

  try {
    const parsedTheme = JSON.parse(rawValue);
    applyTheme(parsedTheme);
  } catch (error) {
    const message = error && error.message ? error.message : 'Invalid theme JSON.';
    showStatus(message, 'error');
  }
}

function setDefaultTheme() {
  applyTheme(defaultTheme);
}

function applyDemoTheme(key) {
  const selectedTheme = demoThemes[key];
  if (!selectedTheme) {
    showStatus('Demo theme not found.', 'error');
    return;
  }

  applyTheme(selectedTheme);
}

async function analyzeWeddingCard(imageFile) {
  if (!imageFile) {
    throw new Error('Please select a wedding card first.');
  }

  const validTypes = ['image/jpeg', 'image/png', 'image/webp'];
  const fileName = (imageFile.name || '').toLowerCase();
  const hasValidExt = [/\.jpg$/, /\.jpeg$/, /\.png$/, /\.webp$/].some((pattern) => pattern.test(fileName));

  if (!validTypes.includes(imageFile.type) && !hasValidExt) {
    throw new Error('Please upload a JPG, PNG, JPEG, or WEBP image.');
  }

  if (imageFile.size > 10 * 1024 * 1024) {
    throw new Error('The selected image is too large. Please upload an image under 10 MB.');
  }

  const formData = new FormData();
  formData.append('image', imageFile);

  let response;

  try {
    response = await fetch('/api/analyze-theme', {
      method: 'POST',
      body: formData
    });
  } catch (error) {
    throw new Error('Unable to connect to the AI analyzer. Make sure the local server is running.');
  }

  if (!response.ok) {
    let errorMessage = 'AI analysis failed. Please try again.';

    try {
      const payload = await response.json();
      if (payload && payload.error) {
        errorMessage = payload.error;
      }
    } catch (error) {
      errorMessage = 'AI analysis failed. Please try again.';
    }

    throw new Error(errorMessage);
  }

  const payload = await response.json();

  if (!payload || !payload.success || !payload.theme) {
    throw new Error('The AI returned an invalid theme. Please try again.');
  }

  return payload.theme;
}

function setLoadingState(isLoading) {
  analyzeButton.disabled = isLoading;
  regenerateButton.disabled = isLoading;

  if (isLoading) {
    analyzeButton.textContent = 'Analyzing Wedding Card...';
    showStatus('Analyzing wedding card...', 'info');
  } else {
    analyzeButton.textContent = 'Analyze Wedding Card with AI';
    showStatus('Theme Generated ✓', 'success');
  }
}

async function handleAnalyzeTheme() {
  if (!selectedFile) {
    showStatus('Please select a wedding card first.', 'error');
    return;
  }

  try {
    setLoadingState(true);
    const theme = await analyzeWeddingCard(selectedFile);
    applyTheme(theme);
    showStatus('Theme Generated ✓', 'success');
  } catch (error) {
    showStatus(error && error.message ? error.message : 'AI analysis failed. Please try again.', 'error');
  } finally {
    setLoadingState(false);
  }
}

function copyCurrentThemeJson() {
  const value = themeJsonInput.value.trim();

  if (!value) {
    showStatus('Nothing to copy yet.', 'error');
    return;
  }

  navigator.clipboard.writeText(value)
    .then(() => {
      showStatus('Theme JSON copied.', 'success');
    })
    .catch(() => {
      showStatus('Unable to copy JSON in this browser.', 'error');
    });
}

function downloadCurrentThemeJson() {
  const value = themeJsonInput.value.trim();

  if (!value) {
    showStatus('No theme JSON available to download.', 'error');
    return;
  }

  try {
    const blob = new Blob([value], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'wedding-theme.json';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    showStatus('Theme JSON downloaded.', 'success');
  } catch (error) {
    showStatus('Unable to download JSON.', 'error');
  }
}

function resetTheme() {
  applyTheme(defaultTheme);
}

function handleFileUpload(event) {
  const file = event.target.files && event.target.files[0];

  if (!file) {
    selectedFile = null;
    analyzeButton.disabled = true;
    regenerateButton.disabled = true;
    return;
  }

  if (file.size > 10 * 1024 * 1024) {
    showStatus('The selected image is too large. Please upload an image under 10 MB.', 'error');
    selectedFile = null;
    analyzeButton.disabled = true;
    regenerateButton.disabled = true;
    return;
  }

  const acceptedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
  const extensionAllowed = ['jpg', 'jpeg', 'png', 'webp'];
  const fileName = file.name.toLowerCase();
  const hasValidExtension = extensionAllowed.some((type) => fileName.endsWith(type));

  if (!acceptedTypes.includes(file.type) && !hasValidExtension) {
    showStatus('Please upload a JPG, PNG, JPEG, or WEBP image.', 'error');
    selectedFile = null;
    analyzeButton.disabled = true;
    regenerateButton.disabled = true;
    return;
  }

  selectedFile = file;
  analyzeButton.disabled = false;
  regenerateButton.disabled = false;

  const reader = new FileReader();

  reader.onload = function onLoad(loadEvent) {
    imagePreview.src = loadEvent.target.result;
    imagePreviewWrap.classList.remove('hidden');
    showStatus('Wedding card preview loaded.', 'success');
  };

  reader.onerror = function onError() {
    showStatus('Unable to read the selected image.', 'error');
  };

  reader.readAsDataURL(file);
}

function initializeDemoButtons() {
  document.querySelectorAll('.demo-button').forEach((button) => {
    button.addEventListener('click', () => {
      const demoName = button.dataset.demo;
      applyDemoTheme(demoName);
    });
  });
}

document.getElementById('applyThemeButton').addEventListener('click', applyThemeFromJson);
document.getElementById('copyJsonButton').addEventListener('click', copyCurrentThemeJson);
document.getElementById('downloadJsonButton').addEventListener('click', downloadCurrentThemeJson);
document.getElementById('resetThemeButton').addEventListener('click', resetTheme);
document.getElementById('regenerateThemeButton').addEventListener('click', handleAnalyzeTheme);
cardUpload.addEventListener('change', handleFileUpload);
analyzeButton.addEventListener('click', handleAnalyzeTheme);

initializeDemoButtons();
setDefaultTheme();
analyzeButton.disabled = true;
regenerateButton.disabled = true;

// TODO PHASE 2:
// Send wedding card image to Gemini API.
// Receive structured Theme JSON.
// Pass the result to applyTheme(theme).
