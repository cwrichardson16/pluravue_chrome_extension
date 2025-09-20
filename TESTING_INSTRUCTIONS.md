# How to Test Your Chrome Extension Locally

## Step-by-Step Guide

### 1. Make Your UI Changes
Edit any files you want:
- `popup.html` - The popup UI structure
- `popup.js` - The popup functionality
- CSS in `<style>` tags in `popup.html` - The styling
- `content.js` - Content script changes
- `background.js` - Background service worker

### 2. Load Extension in Chrome

1. Open Chrome and go to: `chrome://extensions/`
   - Or: Menu (⋮) → Extensions → Manage Extensions

2. Enable "Developer mode" (toggle in top-right corner)

3. Click "Load unpacked"

4. Navigate to your extension folder:
   ```
   /Users/connerrichardson/Desktop/pluravue/PluraVue_Chrome_Extension
   ```

5. Click "Select" - Your extension will now be loaded!

### 3. Test Your Changes

- Click the extension icon in Chrome's toolbar to open the popup
- Make changes to your code files
- After making changes, go back to `chrome://extensions/`
- Click the **reload icon** (🔄) on your extension card to reload it
- Click the extension icon again to see your changes

### 4. Debug if Needed

- Right-click the extension popup → "Inspect" to open DevTools
- Check the Console tab for errors
- Use the Elements tab to inspect/modify CSS in real-time
- Check `chrome://extensions/` → "Errors" button if something breaks

### 5. When Ready to Upload

Once you're happy with your changes:
```bash
git add .
git commit -m "Your commit message"
git push
```

## Quick Tips

- **Hot Reload**: After editing files, just click the reload button on the extension card
- **No Need to Close Popup**: You can keep the popup open while editing, then reload
- **Test on Different Sites**: Your content script runs on all sites, test it on different pages
- **Check Console**: Always check the browser console for errors

