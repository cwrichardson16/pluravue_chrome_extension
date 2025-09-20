// PluraVue EHR Integration Chrome Extension
// Content script for specialist referral fax functionality

console.log('PluraVue EHR Integration loaded');

// Global variables
let floatingIcon = null;
let faxForm = null;
let isFormOpen = false;

// Initialize extension
function initializeExtension() {
  // Init guard: prevent double initialization
  if (window.__pluravue_initialized) {
    console.log('PluraVue: already initialized');
    return;
  }
  window.__pluravue_initialized = true;
  
  // Only run in main window, not iframes
  if (window !== window.top) return;
  
  // Check for secure context
  if (!window.isSecureContext) {
    console.log('PluraVue: Not running in secure context');
    return;
  }
  
  // Clean up any existing instances
  cleanupExistingInstances();
  
  // Add floating icon
  addFloatingIcon();
  
  // Inject styles
  injectStyles();
  
  console.log('PluraVue EHR Integration initialized');
}

// Clean up any existing extension instances
function cleanupExistingInstances() {
  // Use precise selectors to avoid deleting unrelated elements
  const ids = ['pluravue-floating-icon', 'pluravue-fax-form', 'pluravue-data-modal'];
  ids.forEach(id => {
    const el = document.getElementById(id);
    if (el) {
      try {
        el.remove();
      } catch (e) {
        console.warn('Cleanup remove error', e);
      }
    }
  });
  
  // Remove particular classes/toasts
  document.querySelectorAll('.pluravue-toast').forEach(t => {
    try {
      t.remove();
    } catch (e) {
      console.warn('Error removing toast:', e);
    }
  });
  
  // Reset global variables
  floatingIcon = null;
  faxForm = null;
  isFormOpen = false;
}

// Add floating icon to bottom-right corner
function addFloatingIcon() {
  // If an icon already exists in the DOM, reuse it
  const existing = document.getElementById('pluravue-floating-icon');
  if (existing) {
    floatingIcon = existing;
    return;
  }
  
  // Remove existing icon if present
  if (floatingIcon) {
    floatingIcon.remove();
  }
  
  floatingIcon = document.createElement('div');
  floatingIcon.id = 'pluravue-floating-icon';
  floatingIcon.innerHTML = `
    <div style="
      width: 36px;
      height: 36px;
      background: url('${chrome.runtime?.getURL('logo_original.png') || 'logo_original.png'}') center/contain no-repeat;
      background-size: 28px 28px;
    "></div>
  `;
  
  floatingIcon.style.cssText = `
    position: fixed !important;
    bottom: 20px !important;
    right: 20px !important;
    left: auto !important;
    top: auto !important;
    width: 44px !important;
    height: 44px !important;
    background: white !important;
    border-radius: 8px !important;
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15) !important;
    cursor: pointer !important;
    z-index: 2147483647 !important;
    display: flex !important;
    align-items: center !important;
    justify-content: center !important;
    transition: transform 0.2s ease !important;
    border: 1px solid #e0e0e0 !important;
    margin: 0 !important;
    padding: 0 !important;
    transform: none !important;
    float: none !important;
    clear: none !important;
  `;
  
  // Hover effect
  floatingIcon.addEventListener('mouseenter', () => {
    floatingIcon.style.transform = 'scale(1.1)';
  });
  
  floatingIcon.addEventListener('mouseleave', () => {
    floatingIcon.style.transform = 'scale(1)';
  });
  
  // Click handler
  floatingIcon.addEventListener('click', (e) => {
    e.preventDefault();
    e.stopPropagation();
    
    if (!isFormOpen) {
      showFaxForm();
    }
  });
  
  document.body.appendChild(floatingIcon);
  
  // Force correct positioning after a short delay to override any CSS conflicts
  setTimeout(() => {
    if (floatingIcon && floatingIcon.parentNode) {
      floatingIcon.style.position = 'fixed';
      floatingIcon.style.bottom = '20px';
      floatingIcon.style.right = '20px';
      floatingIcon.style.left = 'auto';
      floatingIcon.style.top = 'auto';
      floatingIcon.style.zIndex = '2147483647';
      console.log('PluraVue: Icon positioning enforced');
    }
  }, 100);
}

// Show fax form in top-right corner
function showFaxForm() {
  if (isFormOpen) return;
  
  // Remove existing form
  if (faxForm) {
    faxForm.remove();
  }
  
  faxForm = document.createElement('div');
  faxForm.id = 'pluravue-fax-form';
  faxForm.innerHTML = `
    <div class="pluravue-header">
      <div class="pluravue-logo-section">
        <img src="${chrome.runtime?.getURL('logo_original.png') || 'logo_original.png'}" alt="PluraVue" class="pluravue-logo">
        <span class="pluravue-title">PluraVue</span>
      </div>
      <div class="pluravue-header-buttons">
        <button id="pluravue-close-btn" class="pluravue-close-btn">×</button>
      </div>
    </div>
    
    <div class="pluravue-form-content">
      <form id="pluravue-fax-form-element">
        <!-- Patient Information -->
        <div class="pluravue-section">
          <h3>Patient Information</h3>
          <div class="pluravue-form-row">
            <div class="pluravue-form-group">
              <label>Patient Name *</label>
              <input type="text" id="patient-name" name="patientName" required>
            </div>
            <div class="pluravue-form-group">
              <label>Date of Birth *</label>
              <input type="date" id="patient-dob" name="patientDOB" required>
            </div>
          </div>
        </div>
        
        <!-- Referring Provider -->
        <div class="pluravue-section">
          <h3>Referring Provider</h3>
          <div class="pluravue-form-group">
            <label>Provider Name *</label>
            <input type="text" id="provider-name" name="providerName" required>
          </div>
        </div>
        
        <!-- Specialist Information -->
        <div class="pluravue-section">
          <h3>Specialist Information</h3>
          <div class="pluravue-form-row">
            <div class="pluravue-form-group">
              <label>Specialist Name *</label>
              <input type="text" id="specialist-name" name="specialistName" required>
            </div>
            <div class="pluravue-form-group">
              <label>Fax Number *</label>
              <input type="tel" id="specialist-fax" name="specialistFax" required>
            </div>
          </div>
        </div>
        
        <!-- Treatment Information -->
        <div class="pluravue-section">
          <h3>Treatment Information</h3>
          <div class="pluravue-form-row">
            <div class="pluravue-form-group">
              <label>Date *</label>
              <input type="date" id="treatment-date" name="treatmentDate" required>
            </div>
            <div class="pluravue-form-group">
              <label>Report Type *</label>
              <select id="report-type" name="reportType" required>
                <option value="">Select Report Type</option>
                <option value="Consultation">Consultation</option>
                <option value="Follow-up">Follow-up</option>
                <option value="Procedure">Procedure</option>
                <option value="Lab Results">Lab Results</option>
                <option value="Imaging">Imaging</option>
                <option value="Pathology">Pathology</option>
                <option value="Other">Other</option>
              </select>
            </div>
          </div>
          <div class="pluravue-form-group">
            <label>Urgency *</label>
            <select id="urgency" name="urgency" required>
              <option value="">Select Urgency</option>
              <option value="Routine">Routine</option>
              <option value="Urgent">Urgent</option>
              <option value="Stat">Stat</option>
            </select>
          </div>
        </div>
        
        <div class="pluravue-form-group" id="other-report-type-group" style="display: none;">
          <label>Other Report Type</label>
          <input type="text" id="other-report-type" name="otherReportType">
        </div>
        
        <!-- Additional Notes -->
        <div class="pluravue-section">
          <div class="pluravue-form-group">
            <label>Additional Notes</label>
            <textarea id="additional-notes" name="additionalNotes" rows="3" placeholder="Any additional information..."></textarea>
          </div>
        </div>
        
        <!-- Submit Button -->
        <div class="pluravue-submit-section">
          <button type="submit" id="pluravue-send-fax" class="pluravue-send-btn">
            Send Fax
          </button>
        </div>
      </form>
    </div>
  `;
  
  faxForm.style.cssText = `
    position: fixed !important;
    top: 20px !important;
    right: 20px !important;
    width: 400px !important;
    max-height: calc(100vh - 40px) !important;
    background: white !important;
    border-radius: 12px !important;
    box-shadow: 0 8px 32px rgba(0, 0, 0, 0.12) !important;
    z-index: 10001 !important;
    overflow: hidden !important;
    font-family: 'Inter', 'Open Sans', -apple-system, BlinkMacSystemFont, sans-serif !important;
  `;
  
  console.log('PluraVue: Form positioned at top-right corner');
  
  document.body.appendChild(faxForm);
  isFormOpen = true;
  
  // Add event listeners
  setupFormEventListeners();
  
  // Treatment date field left empty for manual entry
}

// Setup form event listeners
function setupFormEventListeners() {
  // Close button
  const closeBtn = document.getElementById('pluravue-close-btn');
  if (closeBtn) {
    closeBtn.addEventListener('click', (e) => {
      e.preventDefault();
      e.stopPropagation();
      closeFaxForm();
    });
  }
  
  
  // Report type change
  const reportTypeSelect = document.getElementById('report-type');
  if (reportTypeSelect) {
    reportTypeSelect.addEventListener('change', (e) => {
      const otherGroup = document.getElementById('other-report-type-group');
      if (otherGroup) {
        if (e.target.value === 'Other') {
          otherGroup.style.display = 'block';
        } else {
          otherGroup.style.display = 'none';
        }
      }
    });
  }
  
  // Form submission
  const formElement = document.getElementById('pluravue-fax-form-element');
  if (formElement) {
    console.log('PluraVue: Form element found, adding submit listener');
    formElement.addEventListener('submit', (e) => {
      e.preventDefault();
      e.stopPropagation();
      console.log('PluraVue: Form submit event triggered');
      sendFax();
    });
  } else {
    console.error('PluraVue: Form element not found!');
  }
  
  // Click outside to close
  document.addEventListener('click', (e) => {
    if (faxForm && !faxForm.contains(e.target) && floatingIcon && !floatingIcon.contains(e.target)) {
      closeFaxForm();
    }
  });
}

// Close fax form
function closeFaxForm() {
  if (faxForm) {
    faxForm.remove();
    faxForm = null;
    isFormOpen = false;
  }
}




// Send fax
async function sendFax() {
  let sendBtn = null;
  
  try {
    console.log('PluraVue: Starting fax send process...');
    
    // Safely get send button
    sendBtn = document.getElementById('pluravue-send-fax');
    if (!sendBtn) {
      console.warn('Send button not found - form may not be open');
      showToast('Please open the form first', 'error');
      return;
    }
    
    // Update button state
    const originalText = sendBtn.textContent;
    sendBtn.textContent = 'Sending...';
    sendBtn.disabled = true;
    
    // Wait a bit to ensure UI updates
    await new Promise(resolve => setTimeout(resolve, 100));
    
    // Safely collect form data
    const formElement = document.getElementById('pluravue-fax-form-element');
    if (!formElement) {
      throw new Error('Form not found');
    }
    
    const formData = new FormData(formElement);
    const faxData = Object.fromEntries(formData.entries());
    
    // Validate required fields
    const requiredFields = ['patientName', 'patientDOB', 'providerName', 'specialistName', 'specialistFax', 'treatmentDate', 'urgency', 'reportType'];
    const missingFields = requiredFields.filter(field => !faxData[field]);
    
    if (missingFields.length > 0) {
      showToast(`Please fill in required fields: ${missingFields.join(', ')}`, 'error');
      return;
    }
    
    // Send fax data to background script
    if (!chrome.runtime?.sendMessage) {
      throw new Error('Chrome extension API not available');
    }
    
    const response = await chrome.runtime.sendMessage({
      action: 'sendFax',
      data: faxData
    });
    
    if (response && response.success) {
      showToast('Fax sent successfully!', 'success');
      
      // Close form after successful send
      setTimeout(() => {
        closeFaxForm();
      }, 1500);
    } else {
      throw new Error(response?.error || 'Failed to send fax');
    }
    
  } catch (error) {
    console.error('Error sending fax:', error);
    showToast(`Error sending fax: ${error.message || 'Unknown error'}`, 'error');
  } finally {
    // Safely restore button state
    if (sendBtn) {
      try {
        sendBtn.textContent = 'Send Fax';
        sendBtn.disabled = false;
      } catch (buttonError) {
        console.warn('Error restoring button state:', buttonError);
      }
    }
  }
}

// Show toast notification
function showToast(message, type = 'info') {
    const low = keywords.map(k => k.toLowerCase());
    
    // Search in labels first
    for (const label of document.querySelectorAll('label')) {
      const labelText = (label.innerText || '').toLowerCase();
      if (low.some(k => labelText.includes(k))) {
        // Find associated input
        const forAttr = label.getAttribute('for');
        if (forAttr) {
          const input = document.getElementById(forAttr);
          if (input) return getInputValue(input);
        }
        // Look for input sibling
        const input = label.querySelector('input, textarea, select');
        if (input) return getInputValue(input);
        const next = label.nextElementSibling;
        if (next && (next.matches('input, textarea, select') || next.querySelector('input'))) {
          const candidate = next.matches('input, textarea, select') ? next : next.querySelector('input, textarea, select');
          return getInputValue(candidate);
        }
      }
    }
    
    // Search in inputs with matching attributes
    for (const input of document.querySelectorAll('input, textarea, select')) {
      if (isExtensionElement(input)) continue;
      const attrs = (input.name || '') + ' ' + (input.id || '') + ' ' + (input.placeholder || '');
      const attrsLower = attrs.toLowerCase();
      if (low.some(k => attrsLower.includes(k))) {
        return getInputValue(input);
      }
    }
    
    // Search in visible text for patterns
    for (const element of document.querySelectorAll('span, div, p, td, th')) {
      if (isExtensionElement(element)) continue;
      const text = (element.innerText || '').trim();
      if (!text) continue;
      
      const patternMatch = matchRegexFields(text);
      if (patternMatch) return patternMatch;
    }
    
    return null;
  }
  
  function getInputValue(element) {
    if (!element) return null;
    if (element.value && element.value.trim()) return element.value.trim();
    return (element.innerText || element.textContent || '').trim() || null;
  }
  
  // Extract patient name with improved patterns
  console.log('Searching for patient name...');
  result.patientName = findByLabelKeywords([
    'patient name', 'name', 'pt name', 'patient:', 'full name', 
    'first name', 'last name', 'patient full name', 'patient info',
    'demographics', 'patient demographics', 'pt info'
  ]) || findNameByPattern() || findNameInText();
  
  if (result.patientName) {
    console.log('Found patient name:', result.patientName);
  } else {
    console.log('No patient name found');
  }
  
  // Extract DOB
  result.patientDOB = findByLabelKeywords([
    'dob', 'date of birth', 'birth date', 'birthday', 'patient dob'
  ]) || matchRegexInPage(dateRegex());
  
  
  // Extract provider name
  result.providerName = findByLabelKeywords([
    'provider', 'attending', 'ordering provider', 'physician', 'doc', 
    'clinician', 'provider name', 'doctor', 'attending physician'
  ]) || findProviderFromHeader();
  
  
  return result;
}

// Extract from metadata
function extractFromMeta() {
  console.log('Extracting from metadata...');
  const result = {};
  const metas = Array.from(document.getElementsByTagName('meta'));
  
  metas.forEach(m => {
    const name = (m.getAttribute('name') || '').toLowerCase();
    const prop = (m.getAttribute('property') || '').toLowerCase();
    const content = m.getAttribute('content') || '';
    if (!content) return;
    
    if (name.includes('patient') && name.includes('name')) result.patientName = content;
    if (name.includes('dob') || name.includes('dateofbirth')) result.patientDOB = content;
    if (name.includes('provider') || name.includes('physician')) result.providerName = content;
    
    if (prop.includes('patient:name')) result.patientName = content;
    if (prop.includes('patient:dob')) result.patientDOB = content;
    if (prop.includes('provider:name')) result.providerName = content;
  });
  
  // Check for JSON data in meta tags
  const appMeta = metas.find(m => m.getAttribute('content') && m.getAttribute('content').trim().startsWith('{'));
  if (appMeta) {
    try {
      const j = JSON.parse(appMeta.getAttribute('content'));
      if (j.patientName || j.patient) result.patientName = result.patientName || j.patientName || j.patient;
      if (j.dob || j.birthDate) result.patientDOB = result.patientDOB || j.dob || j.birthDate;
      if (j.provider || j.providerName) result.providerName = result.providerName || j.provider || j.providerName;
    } catch (e) {
      console.warn('Failed to parse JSON meta content:', e);
    }
  }
  
  return result;
}

// Extract from JSON-LD
function extractFromJSONLD() {
  console.log('Extracting from JSON-LD...');
  const result = {};
  const scripts = Array.from(document.querySelectorAll('script[type="application/ld+json"]'));
  
  for (const s of scripts) {
    try {
      const j = JSON.parse(s.textContent);
      if (j['@type'] === 'Person' || j.name) {
        result.patientName = result.patientName || j.name || j.patientName || null;
        if (j.birthDate) result.patientDOB = result.patientDOB || j.birthDate;
      }
    } catch (e) {
      console.warn('Failed to parse JSON-LD:', e);
    }
  }
  
  return result;
}

// Extract from window objects (safer approach without CSP violations)
function extractFromWindowObjects() {
  console.log('Extracting from window objects...');
  const result = {};
  
  try {
    // Try to access common window object patterns
    const windowKeys = [
      '__INITIAL_STATE__', '__APP_STATE__', '__DATA__', 
      'initialState', 'appState', '__PATIENT__'
    ];
    
    for (const key of windowKeys) {
      try {
        if (window[key]) {
          const obj = window[key];
          
          // Check for patient data
          if (obj.patient) {
            result.patientName = result.patientName || obj.patient.name || obj.patient.patientName;
            result.patientDOB = result.patientDOB || obj.patient.dob || obj.patient.birthDate;
          }
          
          // Check for user/provider data
          if (obj.user) {
            result.providerName = result.providerName || obj.user.name || obj.user.fullName;
          }
          
          if (obj.provider) {
            result.providerName = result.providerName || obj.provider.name || obj.provider.fullName;
          }
        }
      } catch (e) {
        // Silently continue if access is blocked
        console.debug(`Could not access window.${key}:`, e.message);
      }
    }
  } catch (e) {
    console.warn('Error accessing window objects:', e);
  }
  
  return result;
}

// Deep merge objects
function deepMerge(...objs) {
  const out = {};
  objs.forEach(o => {
    if (!o) return;
    for (const k of Object.keys(o)) {
      if (!out[k] && o[k]) out[k] = o[k];
    }
  });
  return out;
}

// Enhanced regex patterns
function dateRegex() {
  return /\b(0?[1-9]|1[0-2])[\/\-](0?[1-9]|[12][0-9]|3[01])[\/\-](19|20)\d{2}\b|\b(19|20)\d{2}-\d{2}-\d{2}\b|\b(\d{1,2} [A-Za-z]{3,9} \d{4})\b/g;
}

function phoneRegex() {
  return /\b\(?\d{3}\)?[\s.-]?\d{3}[\s.-]?\d{4}\b/g;
}

function mrnRegex() {
  return /(?:mrn|medical record|chart|patient id|account)[^0-9]{0,5}([0-9\-]{4,20})/i;
}

function matchRegexInPage(regex) {
  const text = document.body.innerText || '';
  const m = text.match(regex);
  if (m && m.length) return m[0].trim();
  return null;
}

function matchRegexFields(txt) {
  const mrn = txt.match(/(?:MRN|Acct|Account|Chart|Patient ID)[:\s]*([0-9\-]{4,20})/i);
  if (mrn) return mrn[1];
  return null;
}

function findNameByPattern() {
  const body = document.body.innerText || '';
  // Multiple name patterns to try
  const patterns = [
    // Patient: John Doe, Pt: John Doe, Name: John Doe
    /(?:Patient[:\\s]|Pt[:\\s]|Name[:\\s])([A-Z][a-z]+\\s[A-Z][a-z]+(?:\\s[A-Z][a-z]+)?)/i,
    // Patient Name: John Doe
    /Patient\\s+Name[:\\s]+([A-Z][a-z]+\\s[A-Z][a-z]+(?:\\s[A-Z][a-z]+)?)/i,
    // Last, First format
    /([A-Z][a-z]+,\\s[A-Z][a-z]+(?:\\s[A-Z][a-z]+)?)/,
    // Just First Last (more permissive)
    /\\b([A-Z][a-z]{2,}\\s[A-Z][a-z]{2,}(?:\\s[A-Z][a-z]{2,})?)\\b/,
    // Figma/design tool specific patterns
    /(?:Text|Label|Name|Title)[:\\s]*([A-Z][a-z]+\\s[A-Z][a-z]+(?:\\s[A-Z][a-z]+)?)/i,
    // Generic name-like patterns in quotes or after colons
    /[:\\s]([A-Z][a-z]+\\s[A-Z][a-z]+(?:\\s[A-Z][a-z]+)?)[\\s\\n]/
  ];
  
  for (const pattern of patterns) {
    const match = body.match(pattern);
    if (match) {
      const name = match[1].trim();
      // Additional validation - make sure it looks like a real name
      if (isValidName(name)) {
        return name;
      }
    }
  }
  return null;
}

function findNameInText() {
  // Look for names in visible text elements
  const textElements = document.querySelectorAll('span, div, p, td, th, h1, h2, h3, h4, h5, h6');
  
  console.log(`Checking ${textElements.length} text elements for names...`);
  
  for (const element of textElements) {
    if (isExtensionElement(element)) continue;
    
    const text = (element.textContent || '').trim();
    if (!text || text.length < 3 || text.length > 100) continue;
    
    // Skip if it's clearly a label
    const lowerText = text.toLowerCase();
    if (lowerText.includes('patient') || lowerText.includes('name') || 
        lowerText.includes('demographics') || lowerText.includes('information')) {
      continue;
    }
    
    // Check if it looks like a name
    if (isValidName(text)) {
      console.log(`Found potential name in text: "${text}"`);
      return text;
    }
  }
  
  console.log('No names found in text elements');
  return null;
}

function isValidName(name) {
  if (!name || typeof name !== 'string') return false;
  
  const trimmed = name.trim();
  if (trimmed.length < 3 || trimmed.length > 100) return false;
  
  // Must contain at least one space (first and last name)
  if (!trimmed.includes(' ')) return false;
  
  // Check for valid name pattern (letters, spaces, hyphens, apostrophes, periods)
  if (!/^[A-Za-z\s\-'\.]+$/.test(trimmed)) return false;
  
  // Must have at least 2 words
  const words = trimmed.split(/\s+/);
  if (words.length < 2) return false;
  
  // Each word should be at least 2 characters and start with capital letter
  for (const word of words) {
    if (word.length < 2) return false;
    if (!/^[A-Z]/.test(word)) return false;
  }
  
  // Exclude common non-name patterns
  const excludePatterns = [
    /patient/i, /name/i, /demographics/i, /information/i, /medical/i,
    /record/i, /chart/i, /account/i, /insurance/i, /group/i, /status/i,
    /primary/i, /secondary/i, /copay/i, /visited/i, /pharmacy/i,
    /height/i, /weight/i, /smoking/i, /dob/i, /phone/i, /address/i
  ];
  
  for (const pattern of excludePatterns) {
    if (pattern.test(trimmed)) return false;
  }
  
  return true;
}

function findProviderFromHeader() {
  const headers = Array.from(document.querySelectorAll('header, nav, .header, .topbar, .toolbar'));
  for (const h of headers) {
    const txt = (h.innerText || '').toLowerCase();
    if (txt.includes('provider') || txt.includes('dr ') || txt.includes('physician')) {
      const m = h.innerText.match(/(Dr\\.?\\s?[A-Z][a-z]+\\s?[A-Z]?[a-z]+|[A-Z][a-z]+\\s[A-Z][a-z]+)/);
      if (m) return m[0];
    }
  }
  return null;
}

// Find EHR mapping for hostname
function findEHRMapping(hostname) {
  for (const [domain, mapping] of Object.entries(EHR_MAPPINGS)) {
    if (hostname.includes(domain)) {
      return mapping;
    }
  }
  return null;
}

// Extract data using EHR-specific mapping
function extractUsingEHRMapping(mapping) {
  const result = {};
  
  for (const [field, selectors] of Object.entries(mapping)) {
    for (const selector of selectors) {
      try {
        const element = document.querySelector(selector);
        if (element) {
          const text = element.textContent || element.value || '';
          if (text.trim()) {
            result[field] = text.trim();
            console.log(`Found ${field} using selector ${selector}: ${text.trim()}`);
            break; // Use first match
          }
        }
      } catch (e) {
        console.warn(`Error with selector ${selector}:`, e);
      }
    }
  }
  
  return result;
}

// Check if element is from browser extensions
function isExtensionElement(element) {
  const extensionSelectors = [
    '[data-grammarly]',
    '[data-intercom]',
    '[data-extension]',
    '.grammarly',
    '.intercom',
    '.browser-extension'
  ];
  
  return extensionSelectors.some(selector => 
    element.matches(selector) || element.closest(selector)
  );
}


// Update form with extracted data
function updateFormWithData(data) {
  const fieldMappings = {
    patientName: 'patient-name',
    patientDOB: 'patient-dob',
    providerName: 'provider-name'
  };
  
  for (const [dataKey, formId] of Object.entries(fieldMappings)) {
    if (data[dataKey]) {
      const input = document.getElementById(formId);
      if (input) {
        let value = data[dataKey];
        
        // Convert date format if needed (MM/DD/YYYY -> YYYY-MM-DD)
        if (dataKey === 'patientDOB' && value.includes('/')) {
          const dateParts = value.split('/');
          if (dateParts.length === 3) {
            const month = dateParts[0].padStart(2, '0');
            const day = dateParts[1].padStart(2, '0');
            const year = dateParts[2];
            value = `${year}-${month}-${day}`;
          }
        }
        
        input.value = value;
      }
    }
  }
}

// Escape HTML to prevent XSS
function escapeHtml(text) {
  if (!text) return '';
  return text.replace(/&/g, '&amp;')
             .replace(/</g, '&lt;')
             .replace(/>/g, '&gt;')
             .replace(/"/g, '&quot;')
             .replace(/'/g, '&#39;');
}

// Send fax
async function sendFax() {
  let sendBtn = null;
  
  try {
    console.log('PluraVue: Starting fax send process...');
    
    // Safely get send button
    sendBtn = document.getElementById('pluravue-send-fax');
    if (!sendBtn) {
      console.warn('Send button not found - form may not be open');
      showToast('Please open the form first', 'error');
      return;
    }
    
    // Update button state
    const originalText = sendBtn.textContent;
    sendBtn.textContent = 'Sending...';
    sendBtn.disabled = true;
    
    // Wait a bit to ensure UI updates
    await new Promise(resolve => setTimeout(resolve, 100));
    
    // Safely collect form data
    const formElement = document.getElementById('pluravue-fax-form-element');
    if (!formElement) {
      throw new Error('Form not found');
    }
    
    const formData = new FormData(formElement);
    const faxData = Object.fromEntries(formData.entries());
    
    // Validate required fields
    const requiredFields = ['patientName', 'patientDOB', 'providerName', 'specialistName', 'specialistFax', 'treatmentDate', 'urgency', 'reportType'];
    const missingFields = requiredFields.filter(field => !faxData[field]);
    
    if (missingFields.length > 0) {
      showToast(`Please fill in required fields: ${missingFields.join(', ')}`, 'error');
      return;
    }
    
    // Send fax data to background script
    if (!chrome.runtime?.sendMessage) {
      throw new Error('Chrome extension API not available');
    }
    
    const response = await chrome.runtime.sendMessage({
      action: 'sendFax',
      data: faxData
    });
    
    if (response && response.success) {
      showToast('Fax sent successfully!', 'success');
      
      // Close form after successful send
      setTimeout(() => {
        closeFaxForm();
      }, 1500);
    } else {
      throw new Error(response?.error || 'Failed to send fax');
    }
    
  } catch (error) {
    console.error('Error sending fax:', error);
    showToast(`Error sending fax: ${error.message || 'Unknown error'}`, 'error');
  } finally {
    // Safely restore button state
    if (sendBtn) {
      try {
        sendBtn.textContent = 'Send Fax';
        sendBtn.disabled = false;
      } catch (buttonError) {
        console.warn('Error restoring button state:', buttonError);
      }
    }
  }
}

// Show toast notification
function showToast(message, type = 'info') {
  const toast = document.createElement('div');
  toast.className = `pluravue-toast pluravue-toast-${type}`;
  toast.textContent = message;
  
  toast.style.cssText = `
    position: fixed !important;
    bottom: 20px !important;
    right: 20px !important;
    background: ${type === 'success' ? '#4CAF50' : type === 'error' ? '#F44336' : '#2196F3'} !important;
    color: white !important;
    padding: 12px 20px !important;
    border-radius: 8px !important;
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15) !important;
    z-index: 10002 !important;
    font-family: 'Inter', 'Open Sans', sans-serif !important;
    font-size: 14px !important;
    font-weight: 500 !important;
    max-width: 300px !important;
    animation: slideInUp 0.3s ease !important;
  `;
  
  document.body.appendChild(toast);
  
  // Remove toast after 3 seconds
  setTimeout(() => {
    toast.style.animation = 'slideOutDown 0.3s ease';
    setTimeout(() => toast.remove(), 300);
  }, 3000);
}

// Inject CSS styles
function injectStyles() {
  const style = document.createElement('style');
  style.textContent = `
    @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600&display=swap');
    
    /* Reset any conflicting styles for PluraVue elements */
    #pluravue-floating-icon {
      position: fixed !important;
      bottom: 20px !important;
      right: 20px !important;
      left: auto !important;
      top: auto !important;
      z-index: 2147483647 !important;
      margin: 0 !important;
      padding: 0 !important;
      transform: none !important;
      float: none !important;
      clear: none !important;
      display: flex !important;
      align-items: center !important;
      justify-content: center !important;
    }
    
    .pluravue-header {
      background: white !important;
      padding: 16px 20px !important;
      border-bottom: 1px solid #e0e0e0 !important;
      display: flex !important;
      justify-content: space-between !important;
      align-items: center !important;
    }
    
    .pluravue-logo-section {
      display: flex !important;
      align-items: center !important;
      gap: 8px !important;
    }
    
    .pluravue-logo {
      width: 24px !important;
      height: 24px !important;
    }
    
    .pluravue-title {
      font-size: 18px !important;
      font-weight: 600 !important;
      color: #0c4793 !important;
    }
    
    .pluravue-header-buttons {
      display: flex !important;
      gap: 8px !important;
    }
    
    .pluravue-scan-btn {
      background: #0c4793 !important;
      color: white !important;
      border: none !important;
      padding: 8px 16px !important;
      border-radius: 6px !important;
      font-size: 14px !important;
      font-weight: 500 !important;
      cursor: pointer !important;
      transition: background 0.2s ease !important;
    }
    
    .pluravue-scan-btn:hover {
      background: #0a3d7a !important;
    }
    
    .pluravue-close-btn {
      background: #f5f5f5 !important;
      color: #666 !important;
      border: none !important;
      width: 32px !important;
      height: 32px !important;
      border-radius: 6px !important;
      font-size: 18px !important;
      cursor: pointer !important;
      display: flex !important;
      align-items: center !important;
      justify-content: center !important;
    }
    
    .pluravue-close-btn:hover {
      background: #e0e0e0 !important;
    }
    
    .pluravue-form-content {
      padding: 20px !important;
      max-height: calc(100vh - 200px) !important;
      overflow-y: auto !important;
    }
    
    .pluravue-section {
      margin-bottom: 24px !important;
    }
    
    .pluravue-section h3 {
      margin: 0 0 16px 0 !important;
      font-size: 16px !important;
      font-weight: 600 !important;
      color: #333 !important;
      border-bottom: 2px solid #0c4793 !important;
      padding-bottom: 4px !important;
    }
    
    .pluravue-form-row {
      display: flex !important;
      gap: 12px !important;
      margin-bottom: 12px !important;
    }
    
    .pluravue-form-group {
      flex: 1 !important;
    }
    
    .pluravue-form-group label {
      display: block !important;
      margin-bottom: 4px !important;
      font-size: 14px !important;
      font-weight: 500 !important;
      color: #555 !important;
    }
    
    .pluravue-form-group input,
    .pluravue-form-group select,
    .pluravue-form-group textarea {
      width: 100% !important;
      padding: 8px 12px !important;
      border: 1px solid #ddd !important;
      border-radius: 6px !important;
      font-size: 14px !important;
      font-family: inherit !important;
      transition: border-color 0.2s ease !important;
      box-sizing: border-box !important;
    }
    
    .pluravue-form-group input:focus,
    .pluravue-form-group select:focus,
    .pluravue-form-group textarea:focus {
      outline: none !important;
      border-color: #0c4793 !important;
      box-shadow: 0 0 0 2px rgba(12, 71, 147, 0.1) !important;
    }
    
    .pluravue-submit-section {
      margin-top: 24px !important;
      padding-top: 16px !important;
      border-top: 1px solid #e0e0e0 !important;
    }
    
    .pluravue-send-btn {
      width: 100% !important;
      background: #0c4793 !important;
      color: white !important;
      border: none !important;
      padding: 12px 24px !important;
      border-radius: 8px !important;
      font-size: 16px !important;
      font-weight: 600 !important;
      cursor: pointer !important;
      transition: background 0.2s ease !important;
    }
    
    .pluravue-send-btn:hover {
      background: #0a3d7a !important;
    }
    
    .pluravue-send-btn:disabled {
      background: #ccc !important;
      cursor: not-allowed !important;
    }
    
    @keyframes slideInUp {
      from {
        transform: translateY(100%);
        opacity: 0;
      }
      to {
        transform: translateY(0);
        opacity: 1;
      }
    }
    
    @keyframes slideOutDown {
      from {
        transform: translateY(0);
        opacity: 1;
      }
      to {
        transform: translateY(100%);
        opacity: 0;
      }
    }
  `;
  
  document.head.appendChild(style);
}

// Initialize when DOM is ready
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initializeExtension);
} else {
  initializeExtension();
}
