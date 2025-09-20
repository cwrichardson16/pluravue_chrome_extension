# PluraVue EHR Integration Chrome Extension

A professional Chrome extension that integrates with Electronic Health Record (EHR) systems to streamline specialist referrals via fax, eliminating manual data entry and reducing referral time.

## 🎯 Project Goal

Create a Chrome extension that allows healthcare providers to quickly extract patient data from any EHR system and send it via fax to specialists, streamlining the referral process.

## ✨ Core Features

### Floating Icon (Bottom-Right Corner)
- **Position**: Fixed at `bottom: 20px, right: 20px` with `!important` CSS
- **Design**: 44px white rounded square with PluraVue logo (36px) inside
- **Behavior**: Click to open fax form (only if not already open)
- **Styling**: White background, subtle shadow, hover scale effect

### Fax Form (Top-Right Corner)
- **Position**: Fixed at `top: 20px, right: 20px` with `!important` CSS
- **Size**: 400px width, auto height
- **Design**: White background, modern typography (Inter/Open Sans), rounded corners
- **Header**: White background with dark blue text, PluraVue logo, "Scan" button, and "X" close button

### Complete Form Sections
- **Patient Information**: Name, DOB, Phone, MRN
- **Referring Provider**: Name, Phone, Fax
- **Specialist Information**: Name, Phone, Fax, Address
- **Treatment Information**: Date, Type, Urgency (Routine/Urgent/Stat)
- **Report Type**: Dropdown (Consultation, Follow-up, Procedure, Lab Results, Imaging, Pathology, Other)
- **Other Report Type**: Text input (appears when "Other" selected)
- **Additional Notes**: Textarea

### Data Extraction ("Scan" Button)
- **Function**: `extractPatientData()` - scans page for patient demographics
- **Target Elements**: EHR-specific selectors, patient name fields, demographic sections
- **Filtering**: Excludes browser extensions (Grammarly, Intercom, etc.)
- **Validation**: Ensures proper name format, valid phone numbers, etc.
- **Feedback**: Shows toast notification "Patient data extracted successfully!"

### Fax Sending
- **Button**: "Send Fax" with spinner during submission
- **Process**: Collects all form data, calls fax API, shows success/error toast
- **UI**: Button shows "Sending..." with spinner, then returns to normal
- **Feedback**: Toast notification at bottom-right (success/error)

## 🛠️ Technical Requirements

### Chrome Extension Structure
- **Manifest V3** with proper permissions (`activeTab`, `scripting`)
- **Content Script** that injects into all web pages
- **Icons**: 16px, 48px, 128px versions of PluraVue logo
- **Version**: Currently 2.3.0

### CSS Styling
- All styles use `!important` to override EHR styles
- Modern design: Rounded corners, soft shadows, consistent spacing
- Color scheme: White backgrounds, dark blue (#0c4793) accents
- Typography: Inter/Open Sans font stack
- Responsive: Fixed positioning that works across different screen sizes

### JavaScript Features
- Event handling: Proper event prevention and propagation
- Error handling: Try/catch blocks for extension context invalidation
- Data validation: Regex patterns for names, phones, dates
- Toast notifications: Simple, professional success/error messages
- Form persistence: Form stays open after scanning

### EHR Compatibility
- Frame detection: Only runs in main window, not iframes
- Secure context: Checks for HTTPS before running
- Style injection: Moves CSS to `<style>` tag to avoid CSP issues
- Element targeting: Uses multiple selectors to find patient data

## 📁 File Structure

```
/PluraVue Chrome Extension/
├── manifest.json              # Chrome extension config
├── content.js                 # Main functionality
├── background.js              # Background service worker
├── logo_original.svg          # 1024x1024 source logo
├── create_icons.html          # Icon generator tool
├── .gitignore                 # Git ignore file
└── README.md                  # This file
```

## 🚀 Installation & Setup

### Prerequisites
- Chrome browser
- Access to EHR systems for testing

### Installation
1. Clone this repository
2. Open Chrome and go to `chrome://extensions/`
3. Enable "Developer mode"
4. Click "Load unpacked" and select this directory
5. The extension will appear in your extensions list

### Creating Icons
1. Open `create_icons.html` in your browser
2. Click the download buttons to save each icon size
3. Save them as:
   - `icon_16.png`
   - `icon_48.png` 
   - `icon_128.png`

## 🔧 Key Functions

- `addFloatingIcon()` - Creates and positions floating icon
- `showFaxForm()` - Creates and displays fax form
- `extractPatientData()` - Scans page for patient information
- `updateFormWithData()` - Populates form with extracted data
- `sendFax()` - Handles fax sending with API integration
- `showToast()` - Displays success/error notifications

## 👥 User Workflow

1. User visits any EHR system
2. Clicks floating icon (bottom-right)
3. Form opens (top-right)
4. Clicks "Scan" button to extract patient data
5. Reviews and fills any missing fields
6. Clicks "Send Fax" to send referral
7. Receives confirmation toast

## 🔒 Security & Privacy

- Only runs in main window (not iframes)
- Requires secure context (HTTPS)
- No data is stored locally beyond form session
- All data transmission uses secure APIs
- Respects EHR system security policies

## 🐛 Current Issues Fixed

- ✅ Form disappearing after scanning
- ✅ Icon moving to wrong position
- ✅ Missing form sections
- ✅ Inaccurate data extraction
- ✅ Event propagation problems

## 🔮 Future Enhancements

- Integration with specific fax service providers
- EHR-specific data extraction improvements
- Bulk referral capabilities
- Template management
- Analytics and reporting

## 📝 License

[Add your license information here]

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly with various EHR systems
5. Submit a pull request

---

**Note**: This extension is designed to be a professional, reliable tool that healthcare providers can use daily to streamline their referral process while maintaining data accuracy and security.
