// Background script for PluraVue EHR Integration Chrome Extension
// Handles extension lifecycle and fax API integration

console.log('PluraVue EHR Integration background script loaded');

// Extension installation/update
chrome.runtime.onInstalled.addListener((details) => {
  console.log('PluraVue EHR Integration installed/updated:', details.reason);
  
  // Set default settings
  chrome.storage.sync.set({
    installationDate: new Date().toISOString(),
    version: chrome.runtime.getManifest().version,
    faxApiKey: '',
    defaultProviderInfo: {
      name: '',
      phone: '',
      fax: ''
    }
  });
  
  // Welcome notification removed for Manifest V3 compatibility
  // if (details.reason === 'install') {
  //   showWelcomeNotification();
  // }
});

// Handle extension startup
chrome.runtime.onStartup.addListener(() => {
  console.log('PluraVue EHR Integration started');
});

// Handle messages from content scripts
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  console.log('Background received message:', request);
  
  switch (request.action) {
    case 'sendFax':
      handleSendFax(request.data, sendResponse);
      return true; // Keep message channel open
      
    case 'getSettings':
      handleGetSettings(sendResponse);
      return true;
      
    case 'updateSettings':
      handleUpdateSettings(request.data, sendResponse);
      return true;
      
    default:
      sendResponse({ success: false, error: 'Unknown action' });
  }
});

// Send fax via API
async function handleSendFax(faxData, sendResponse) {
  try {
    // Get API key from storage
    const result = await chrome.storage.sync.get(['faxApiKey']);
    const apiKey = result.faxApiKey;
    
    if (!apiKey) {
      sendResponse({ 
        success: false, 
        error: 'Fax API key not configured. Please set it in extension settings.' 
      });
      return;
    }
    
    // TODO: Implement actual fax API call
    // This is where you would integrate with your fax service provider
    // Example structure:
    /*
    const faxPayload = {
      to: faxData.specialistFax,
      from: faxData.providerFax,
      subject: `Referral - ${faxData.patientName}`,
      content: generateFaxContent(faxData),
      apiKey: apiKey
    };
    
    const response = await fetch('https://your-fax-api.com/send', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${apiKey}`
      },
      body: JSON.stringify(faxPayload)
    });
    
    if (!response.ok) {
      throw new Error(`Fax API error: ${response.status}`);
    }
    
    const result = await response.json();
    */
    
    // For now, simulate successful fax sending
    await new Promise(resolve => setTimeout(resolve, 2000));
    
    // Log fax data for debugging
    console.log('Fax data received:', faxData);
    
    sendResponse({ 
      success: true, 
      message: 'Fax sent successfully',
      faxId: 'simulated-' + Date.now()
    });
    
  } catch (error) {
    console.error('Error sending fax:', error);
    sendResponse({ 
      success: false, 
      error: error.message || 'Failed to send fax'
    });
  }
}

// Generate fax content from form data
function generateFaxContent(data) {
  return `
REFERRAL REQUEST

PATIENT INFORMATION:
Name: ${data.patientName}
Date of Birth: ${data.patientDOB}
Phone: ${data.patientPhone || 'N/A'}
MRN: ${data.patientMRN || 'N/A'}

REFERRING PROVIDER:
Name: ${data.providerName}
Phone: ${data.providerPhone || 'N/A'}
Fax: ${data.providerFax}

SPECIALIST INFORMATION:
Name: ${data.specialistName}
Phone: ${data.specialistPhone || 'N/A'}
Fax: ${data.specialistFax}
Address: ${data.specialistAddress || 'N/A'}

TREATMENT INFORMATION:
Date: ${data.treatmentDate}
Type: ${data.treatmentType || 'N/A'}
Urgency: ${data.urgency}
Report Type: ${data.reportType}${data.otherReportType ? ` (${data.otherReportType})` : ''}

ADDITIONAL NOTES:
${data.additionalNotes || 'None'}

---
Sent via PluraVue EHR Integration
${new Date().toLocaleString()}
  `.trim();
}

// Get current settings
async function handleGetSettings(sendResponse) {
  try {
    const result = await chrome.storage.sync.get([
      'installationDate',
      'version',
      'faxApiKey',
      'defaultProviderInfo'
    ]);
    sendResponse({ success: true, data: result });
  } catch (error) {
    console.error('Error getting settings:', error);
    sendResponse({ success: false, error: error.message });
  }
}

// Update settings
async function handleUpdateSettings(data, sendResponse) {
  try {
    await chrome.storage.sync.set(data);
    sendResponse({ success: true });
  } catch (error) {
    console.error('Error updating settings:', error);
    sendResponse({ success: false, error: error.message });
  }
}

// Show welcome notification
function showWelcomeNotification() {
  chrome.notifications.create({
    type: 'basic',
    iconUrl: 'icons/icon_48.png',
    title: 'Welcome to PluraVue EHR Integration!',
    message: 'Your extension is ready to streamline specialist referrals.'
  });
}

// Handle tab updates for EHR detection
chrome.tabs.onUpdated.addListener((tabId, changeInfo, tab) => {
  if (changeInfo.status === 'complete' && tab.url) {
    // Check if this looks like an EHR system
    const ehrKeywords = ['epic', 'cerner', 'allscripts', 'nextgen', 'ehr', 'emr', 'patient', 'medical'];
    const isEHR = ehrKeywords.some(keyword => 
      tab.url.toLowerCase().includes(keyword) || 
      tab.title.toLowerCase().includes(keyword)
    );
    
    if (isEHR) {
      console.log('EHR system detected:', tab.url);
      // Could inject additional EHR-specific functionality here
    }
  }
});

// Handle tab activation
chrome.tabs.onActivated.addListener((activeInfo) => {
  console.log('Tab activated:', activeInfo.tabId);
});
