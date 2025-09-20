// PluraVue EHR Integration Chrome Extension
// Content script for specialist referral fax functionality

// Global variables
let floatingIcon = null;
let faxForm = null;
let isFormOpen = false;

// Initialize extension
function initializeExtension() {
  console.log('PluraVue: Initializing extension...');
  
  // Clean up any existing instances
  cleanupExistingInstances();
  
  // Add floating icon
  addFloatingIcon();
  
  // Inject CSS styles
  injectStyles();
  
  console.log('PluraVue: Extension initialized successfully');
}

// Clean up any existing extension instances
function cleanupExistingInstances() {
  // Use precise selectors to avoid deleting unrelated elements
  const ids = ['pluravue-floating-icon', 'pluravue-fax-form', 'pluravue-data-modal'];
  ids.forEach(id => {
    const el = document.getElementById(id);
    if (el) {
      el.remove();
    }
  });
  
  // Reset global variables
  floatingIcon = null;
  faxForm = null;
  isFormOpen = false;
}

// Add floating icon to bottom-right corner
function addFloatingIcon() {
  // Remove existing icon if any
  if (floatingIcon) {
    floatingIcon.remove();
  }
  
  floatingIcon = document.createElement('div');
  floatingIcon.id = 'pluravue-floating-icon';
  floatingIcon.innerHTML = `
    <div class="pluravue-icon-container">
      <img src="${chrome.runtime?.getURL('logo_original.png') || 'logo_original.png'}" alt="PluraVue" class="pluravue-icon">
    </div>
  `;
  
  floatingIcon.style.cssText = `
    position: fixed !important;
    bottom: 20px !important;
    right: 20px !important;
    width: 60px !important;
    height: 60px !important;
    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%) !important;
    border-radius: 50% !important;
    box-shadow: 0 4px 20px rgba(0, 0, 0, 0.15) !important;
    cursor: pointer !important;
    z-index: 10000 !important;
    display: flex !important;
    align-items: center !important;
    justify-content: center !important;
    transition: all 0.3s ease !important;
    border: 3px solid white !important;
  `;
  
  // Add hover effect
  floatingIcon.addEventListener('mouseenter', () => {
    floatingIcon.style.transform = 'scale(1.1)';
    floatingIcon.style.boxShadow = '0 6px 25px rgba(0, 0, 0, 0.2)';
  });
  
  floatingIcon.addEventListener('mouseleave', () => {
    floatingIcon.style.transform = 'scale(1)';
    floatingIcon.style.boxShadow = '0 4px 20px rgba(0, 0, 0, 0.15)';
  });
  
  // Click handler
  floatingIcon.addEventListener('click', (e) => {
    e.preventDefault();
    e.stopPropagation();
    showFaxForm();
  });
  
  document.body.appendChild(floatingIcon);
  console.log('PluraVue: Floating icon added');
}

// Show fax form in top-right corner
function showFaxForm() {
  if (isFormOpen) {
    closeFaxForm();
    return;
  }
  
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
  
  // Auto-remove after 3 seconds
  setTimeout(() => {
    if (toast.parentNode) {
      toast.parentNode.removeChild(toast);
    }
  }, 3000);
}

// Inject CSS styles
function injectStyles() {
  const style = document.createElement('style');
  style.textContent = `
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
    
    .pluravue-icon-container {
      width: 100%;
      height: 100%;
      display: flex;
      align-items: center;
      justify-content: center;
    }
    
    .pluravue-icon {
      width: 30px !important;
      height: 30px !important;
      border-radius: 50% !important;
    }
    
    .pluravue-header {
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%) !important;
      color: white !important;
      padding: 15px 20px !important;
      display: flex !important;
      justify-content: space-between !important;
      align-items: center !important;
    }
    
    .pluravue-logo-section {
      display: flex !important;
      align-items: center !important;
      gap: 10px !important;
    }
    
    .pluravue-logo {
      width: 24px !important;
      height: 24px !important;
      border-radius: 4px !important;
    }
    
    .pluravue-title {
      font-size: 18px !important;
      font-weight: 600 !important;
    }
    
    .pluravue-header-buttons {
      display: flex !important;
      gap: 10px !important;
    }
    
    .pluravue-close-btn {
      background: rgba(255, 255, 255, 0.2) !important;
      border: none !important;
      color: white !important;
      width: 30px !important;
      height: 30px !important;
      border-radius: 50% !important;
      cursor: pointer !important;
      font-size: 16px !important;
      display: flex !important;
      align-items: center !important;
      justify-content: center !important;
      transition: background 0.2s ease !important;
    }
    
    .pluravue-close-btn:hover {
      background: rgba(255, 255, 255, 0.3) !important;
    }
    
    .pluravue-form-content {
      padding: 20px !important;
      max-height: calc(100vh - 120px) !important;
      overflow-y: auto !important;
    }
    
    .pluravue-section {
      margin-bottom: 20px !important;
    }
    
    .pluravue-section h3 {
      margin: 0 0 15px 0 !important;
      font-size: 16px !important;
      font-weight: 600 !important;
      color: #333 !important;
      border-bottom: 2px solid #f0f0f0 !important;
      padding-bottom: 8px !important;
    }
    
    .pluravue-form-row {
      display: flex !important;
      gap: 15px !important;
      margin-bottom: 15px !important;
    }
    
    .pluravue-form-group {
      flex: 1 !important;
      margin-bottom: 15px !important;
    }
    
    .pluravue-form-group label {
      display: block !important;
      margin-bottom: 5px !important;
      font-weight: 500 !important;
      color: #555 !important;
      font-size: 14px !important;
    }
    
    .pluravue-form-group input,
    .pluravue-form-group select,
    .pluravue-form-group textarea {
      width: 100% !important;
      padding: 10px 12px !important;
      border: 2px solid #e1e5e9 !important;
      border-radius: 6px !important;
      font-size: 14px !important;
      transition: border-color 0.2s ease !important;
      box-sizing: border-box !important;
    }
    
    .pluravue-form-group input:focus,
    .pluravue-form-group select:focus,
    .pluravue-form-group textarea:focus {
      outline: none !important;
      border-color: #667eea !important;
      box-shadow: 0 0 0 3px rgba(102, 126, 234, 0.1) !important;
    }
    
    .pluravue-form-group textarea {
      resize: vertical !important;
      min-height: 80px !important;
    }
    
    .pluravue-submit-section {
      margin-top: 20px !important;
      padding-top: 20px !important;
      border-top: 1px solid #f0f0f0 !important;
    }
    
    .pluravue-send-btn {
      width: 100% !important;
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%) !important;
      color: white !important;
      border: none !important;
      padding: 12px 20px !important;
      border-radius: 6px !important;
      font-size: 16px !important;
      font-weight: 600 !important;
      cursor: pointer !important;
      transition: all 0.2s ease !important;
    }
    
    .pluravue-send-btn:hover {
      transform: translateY(-1px) !important;
      box-shadow: 0 4px 12px rgba(102, 126, 234, 0.3) !important;
    }
    
    .pluravue-send-btn:disabled {
      opacity: 0.6 !important;
      cursor: not-allowed !important;
      transform: none !important;
    }
    
    .pluravue-toast {
      animation: slideInUp 0.3s ease !important;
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
