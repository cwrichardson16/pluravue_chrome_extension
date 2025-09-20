// PluraVue EHR Integration Chrome Extension
// Content script for specialist referral fax functionality

console.log('PluraVue EHR Integration loaded');

// Global variables
let floatingIcon = null;
let faxForm = null;
let isFormOpen = false;

// Initialize extension
function initializeExtension() {
  // Only run in main window, not iframes
  if (window !== window.top) return;
  
  // Check for secure context
  if (!window.isSecureContext) {
    console.log('PluraVue: Not running in secure context');
    return;
  }
  
  // Add floating icon
  addFloatingIcon();
  
  // Inject styles
  injectStyles();
  
  console.log('PluraVue EHR Integration initialized');
}

// Add floating icon to bottom-right corner
function addFloatingIcon() {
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
      background: url('${chrome.runtime.getURL('logo_original.png')}') center/contain no-repeat;
      background-size: 28px 28px;
    "></div>
  `;
  
  floatingIcon.style.cssText = `
    position: fixed !important;
    bottom: 20px !important;
    right: 20px !important;
    width: 44px !important;
    height: 44px !important;
    background: white !important;
    border-radius: 8px !important;
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15) !important;
    cursor: pointer !important;
    z-index: 10000 !important;
    display: flex !important;
    align-items: center !important;
    justify-content: center !important;
    transition: transform 0.2s ease !important;
    border: 1px solid #e0e0e0 !important;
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
        <img src="${chrome.runtime.getURL('logo_original.png')}" alt="PluraVue" class="pluravue-logo">
        <span class="pluravue-title">PluraVue</span>
      </div>
      <div class="pluravue-header-buttons">
        <button id="pluravue-scan-btn" class="pluravue-scan-btn">Scan</button>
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
          <div class="pluravue-form-row">
            <div class="pluravue-form-group">
              <label>Phone Number</label>
              <input type="tel" id="patient-phone" name="patientPhone">
            </div>
            <div class="pluravue-form-group">
              <label>MRN</label>
              <input type="text" id="patient-mrn" name="patientMRN">
            </div>
          </div>
        </div>
        
        <!-- Referring Provider -->
        <div class="pluravue-section">
          <h3>Referring Provider</h3>
          <div class="pluravue-form-row">
            <div class="pluravue-form-group">
              <label>Provider Name *</label>
              <input type="text" id="provider-name" name="providerName" required>
            </div>
            <div class="pluravue-form-group">
              <label>Phone</label>
              <input type="tel" id="provider-phone" name="providerPhone">
            </div>
          </div>
          <div class="pluravue-form-group">
            <label>Fax Number *</label>
            <input type="tel" id="provider-fax" name="providerFax" required>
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
              <label>Phone</label>
              <input type="tel" id="specialist-phone" name="specialistPhone">
            </div>
          </div>
          <div class="pluravue-form-row">
            <div class="pluravue-form-group">
              <label>Fax Number *</label>
              <input type="tel" id="specialist-fax" name="specialistFax" required>
            </div>
            <div class="pluravue-form-group">
              <label>Address</label>
              <input type="text" id="specialist-address" name="specialistAddress">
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
              <label>Type</label>
              <input type="text" id="treatment-type" name="treatmentType">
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
        
        <!-- Report Type -->
        <div class="pluravue-section">
          <h3>Report Type</h3>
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
          <div class="pluravue-form-group" id="other-report-type-group" style="display: none;">
            <label>Other Report Type</label>
            <input type="text" id="other-report-type" name="otherReportType">
          </div>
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
  
  document.body.appendChild(faxForm);
  isFormOpen = true;
  
  // Add event listeners
  setupFormEventListeners();
  
  // Set today's date
  document.getElementById('treatment-date').value = new Date().toISOString().split('T')[0];
}

// Setup form event listeners
function setupFormEventListeners() {
  // Close button
  document.getElementById('pluravue-close-btn').addEventListener('click', (e) => {
    e.preventDefault();
    e.stopPropagation();
    closeFaxForm();
  });
  
  // Scan button
  document.getElementById('pluravue-scan-btn').addEventListener('click', (e) => {
    e.preventDefault();
    e.stopPropagation();
    extractPatientData();
  });
  
  // Report type change
  document.getElementById('report-type').addEventListener('change', (e) => {
    const otherGroup = document.getElementById('other-report-type-group');
    if (e.target.value === 'Other') {
      otherGroup.style.display = 'block';
    } else {
      otherGroup.style.display = 'none';
    }
  });
  
  // Form submission
  document.getElementById('pluravue-fax-form-element').addEventListener('submit', (e) => {
    e.preventDefault();
    e.stopPropagation();
    sendFax();
  });
  
  // Click outside to close
  document.addEventListener('click', (e) => {
    if (faxForm && !faxForm.contains(e.target) && !floatingIcon.contains(e.target)) {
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

// Extract patient data from page
async function extractPatientData() {
  try {
    const scanBtn = document.getElementById('pluravue-scan-btn');
    const originalText = scanBtn.textContent;
    scanBtn.textContent = 'Scanning...';
    scanBtn.disabled = true;
    
    // EHR-specific selectors for patient data
    const selectors = {
      patientName: [
        '[data-testid*="patient-name"]',
        '[id*="patient-name"]',
        '[class*="patient-name"]',
        '[data-field="patientName"]',
        '.patient-name',
        '.patient-info .name',
        '.demographics .name',
        'input[name*="patient"][name*="name"]',
        'input[id*="patient"][id*="name"]'
      ],
      patientDOB: [
        '[data-testid*="patient-dob"]',
        '[id*="patient-dob"]',
        '[class*="patient-dob"]',
        '[data-field="patientDOB"]',
        '.patient-dob',
        '.patient-info .dob',
        '.demographics .dob',
        'input[name*="dob"]',
        'input[name*="birth"]',
        'input[type="date"]'
      ],
      patientPhone: [
        '[data-testid*="patient-phone"]',
        '[id*="patient-phone"]',
        '[class*="patient-phone"]',
        '[data-field="patientPhone"]',
        '.patient-phone',
        '.patient-info .phone',
        '.demographics .phone',
        'input[name*="phone"]',
        'input[type="tel"]'
      ],
      patientMRN: [
        '[data-testid*="mrn"]',
        '[id*="mrn"]',
        '[class*="mrn"]',
        '[data-field="mrn"]',
        '.patient-mrn',
        '.patient-info .mrn',
        '.demographics .mrn',
        'input[name*="mrn"]',
        'input[name*="medical-record"]'
      ]
    };
    
    const extractedData = {};
    
    // Extract data using selectors
    for (const [field, selectorList] of Object.entries(selectors)) {
      for (const selector of selectorList) {
        const element = document.querySelector(selector);
        if (element && element.value && !isExtensionElement(element)) {
          extractedData[field] = element.value.trim();
          break;
        }
      }
    }
    
    // Update form with extracted data
    updateFormWithData(extractedData);
    
    // Show success toast
    showToast('Patient data extracted successfully!', 'success');
    
  } catch (error) {
    console.error('Error extracting patient data:', error);
    showToast('Error extracting patient data', 'error');
  } finally {
    const scanBtn = document.getElementById('pluravue-scan-btn');
    scanBtn.textContent = 'Scan';
    scanBtn.disabled = false;
  }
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
    patientPhone: 'patient-phone',
    patientMRN: 'patient-mrn'
  };
  
  for (const [dataKey, formId] of Object.entries(fieldMappings)) {
    if (data[dataKey]) {
      const input = document.getElementById(formId);
      if (input) {
        input.value = data[dataKey];
      }
    }
  }
}

// Send fax
async function sendFax() {
  try {
    const sendBtn = document.getElementById('pluravue-send-fax');
    const originalText = sendBtn.textContent;
    sendBtn.textContent = 'Sending...';
    sendBtn.disabled = true;
    
    // Collect form data
    const formData = new FormData(document.getElementById('pluravue-fax-form-element'));
    const faxData = Object.fromEntries(formData.entries());
    
    // Validate required fields
    const requiredFields = ['patientName', 'patientDOB', 'providerName', 'providerFax', 'specialistName', 'specialistFax', 'treatmentDate', 'urgency', 'reportType'];
    const missingFields = requiredFields.filter(field => !faxData[field]);
    
    if (missingFields.length > 0) {
      showToast(`Please fill in required fields: ${missingFields.join(', ')}`, 'error');
      return;
    }
    
    // TODO: Implement actual fax API call
    // For now, simulate success
    await new Promise(resolve => setTimeout(resolve, 2000));
    
    showToast('Fax sent successfully!', 'success');
    
    // Close form after successful send
    setTimeout(() => {
      closeFaxForm();
    }, 1500);
    
  } catch (error) {
    console.error('Error sending fax:', error);
    showToast('Error sending fax', 'error');
  } finally {
    const sendBtn = document.getElementById('pluravue-send-fax');
    sendBtn.textContent = 'Send Fax';
    sendBtn.disabled = false;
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
