// Popup script for PluraVue Chrome Extension

document.addEventListener('DOMContentLoaded', function() {
  const statusText = document.getElementById('statusText');
  const analyzePageBtn = document.getElementById('analyzePage');
  const toggleFeaturesBtn = document.getElementById('toggleFeatures');
  const openSettingsBtn = document.getElementById('openSettings');

  // Update status
  function updateStatus(message) {
    statusText.textContent = message;
  }

  // Analyze current page
  analyzePageBtn.addEventListener('click', async function() {
    updateStatus('Analyzing page...');
    
    try {
      // Get the current active tab
      const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
      
      if (!tab) {
        throw new Error('No active tab found');
      }
      
      // Send message to content script to analyze the page
      const response = await chrome.tabs.sendMessage(tab.id, { action: 'analyzePage' });
      
      if (response && response.success) {
        updateStatus(`Found ${response.data.links} links, ${response.data.images} images`);
      } else {
        updateStatus('Analysis complete');
      }
    } catch (error) {
      console.error('Error analyzing page:', error);
      updateStatus('Error analyzing page');
    }
  });

  // Toggle features
  toggleFeaturesBtn.addEventListener('click', async function() {
    updateStatus('Toggling features...');
    
    try {
      // Get current settings
      const result = await chrome.storage.sync.get(['featuresEnabled']);
      const featuresEnabled = result.featuresEnabled !== false; // Default to true
      
      // Toggle the setting
      await chrome.storage.sync.set({ featuresEnabled: !featuresEnabled });
      
      updateStatus(featuresEnabled ? 'Features disabled' : 'Features enabled');
      
      // Update button text
      toggleFeaturesBtn.textContent = featuresEnabled ? 'Enable Features' : 'Disable Features';
      
    } catch (error) {
      console.error('Error toggling features:', error);
      updateStatus('Error toggling features');
    }
  });

  // Open settings (placeholder for now)
  openSettingsBtn.addEventListener('click', function() {
    updateStatus('Settings coming soon!');
  });

  // Initialize popup
  async function initializePopup() {
    try {
      // Load current settings
      const result = await chrome.storage.sync.get(['featuresEnabled']);
      const featuresEnabled = result.featuresEnabled !== false;
      
      // Update button text based on current state
      toggleFeaturesBtn.textContent = featuresEnabled ? 'Disable Features' : 'Enable Features';
      
      updateStatus('Ready to enhance your browsing');
    } catch (error) {
      console.error('Error initializing popup:', error);
      updateStatus('Error loading settings');
    }
  }

  // Initialize when popup opens
  initializePopup();
});
