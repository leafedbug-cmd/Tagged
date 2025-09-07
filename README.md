# License Plate Scanner & Logger

A comprehensive mobile application for real-time license plate scanning and logging with cloud storage capabilities.

## Features

### 🎯 Core Functionality
- **Real-time Camera Scanning**: Live camera feed with ML-powered text recognition
- **GPS Location Tracking**: Automatic location capture with each scan
- **Cloud Storage**: Secure data storage with Supabase backend
- **Image Verification**: Capture and store cropped license plate images
- **Manual Correction**: User verification and text correction interface

### 📱 User Interface
- **Modern Design**: Clean, Material Design-inspired UI
- **Tab Navigation**: Scanner, History, and Settings screens
- **Intuitive Controls**: One-tap capture with visual feedback
- **Responsive Layout**: Optimized for various screen sizes

### 📊 Data Management
- **Comprehensive History**: Searchable list of all scanned plates
- **Advanced Filtering**: Sort by date, alphabetical order
- **Detailed Views**: Full entry details with map integration
- **Export Capabilities**: Share and copy functionality

### ⚙️ Settings & Preferences
- **Location Services**: Toggle GPS tracking
- **Auto-save**: Automatic entry saving options
- **Flash Control**: Camera flash preferences
- **Data Management**: Clear all data, export options

## Technical Architecture

### 🛠️ Technology Stack
- **Frontend**: React Native with Expo
- **Backend**: Supabase (Database, Storage, Real-time)
- **ML/AI**: Text Recognition API integration
- **Navigation**: Expo Router with tab-based layout
- **State Management**: React hooks and context
- **Styling**: StyleSheet with Material Design principles

### 📁 Project Structure
```
├── app/
│   ├── (tabs)/
│   │   ├── index.tsx          # Camera scanner screen
│   │   ├── history.tsx        # History & search screen
│   │   └── settings.tsx       # App settings screen
│   ├── confirmation.tsx       # Entry confirmation screen
│   └── entry-detail.tsx       # Detailed entry view
├── components/
│   ├── ScanOverlay.tsx        # Camera scanning overlay
│   ├── LoadingSpinner.tsx     # Loading indicator
│   └── LicensePlateCard.tsx   # History entry card
├── hooks/
│   └── useSupabaseClient.ts   # Supabase client hook
├── utils/
│   └── textRecognition.ts     # ML text recognition utils
├── types/
│   └── database.ts            # TypeScript database types
└── supabase/
    └── migrations/            # Database schema migrations
```

### 🗄️ Database Schema
```sql
license_plates (
  id              uuid PRIMARY KEY,
  plate_number    text NOT NULL,
  timestamp       timestamptz NOT NULL,
  latitude        float8,
  longitude       float8,
  image_url       text,
  verified        boolean DEFAULT false,
  created_at      timestamptz DEFAULT now()
)
```

## Setup Instructions

### Prerequisites
- Node.js 16+ and npm/yarn
- Expo CLI (`npm install -g @expo/cli`)
- Supabase account and project
- Mobile device or emulator for testing

### 1. Clone and Install
```bash
git clone <repository-url>
cd license-plate-scanner
npm install
```

### 2. Supabase Configuration
1. Create a new Supabase project at [supabase.com](https://supabase.com)
2. Go to Settings → API to get your credentials
3. Copy `.env.example` to `.env` and fill in your Supabase credentials:
   ```
   EXPO_PUBLIC_SUPABASE_URL=your_supabase_project_url
   EXPO_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
   ```

### 3. Database Setup
Run the migration file in your Supabase SQL editor:
```sql
-- Copy contents from supabase/migrations/create_license_plates_table.sql
```

### 4. Run the Application
```bash
# Start Expo development server
npm run dev

# For specific platforms
npx expo run:ios
npx expo run:android
```

## Usage Guide

### Scanning License Plates
1. Open the app and navigate to the Scanner tab
2. Grant camera and location permissions when prompted
3. Point your camera at a license plate
4. Tap the capture button when the plate is clearly visible
5. Review and edit the detected text in the confirmation screen
6. Save the entry to your history

### Managing History
1. Navigate to the History tab to view all scanned plates
2. Use the search bar to find specific plate numbers
3. Sort entries by newest, oldest, or alphabetical order
4. Tap any entry to view detailed information
5. Swipe or use the delete button to remove entries

### Configuring Settings
1. Go to the Settings tab to customize app behavior
2. Toggle location services, auto-save, and flash preferences
3. View statistics about your scanning activity
4. Export or clear your data as needed

## Development Notes

### Text Recognition
The current implementation includes a simulated text recognition service. For production deployment, integrate with:
- Google ML Kit Vision API
- Azure Computer Vision
- AWS Textract
- Custom trained models

### Real-world Considerations
- **Accuracy Optimization**: Tune ML models for license plate formats in your region
- **Performance**: Implement image preprocessing for better recognition rates
- **Privacy**: Ensure compliance with local data protection regulations
- **Offline Support**: Implement local storage with sync capabilities

### Testing Strategy
- **Unit Tests**: Component and utility function testing
- **Integration Tests**: Database and API interaction testing
- **E2E Tests**: Complete user workflow testing
- **Device Testing**: Various Android devices and screen sizes

## Deployment

### Production Build
```bash
# Build for production
npx expo build:android
npx expo build:ios

# Or using EAS Build
eas build --platform all
```

### App Store Submission
1. Configure app icons, splash screens, and metadata
2. Set up proper permissions and privacy descriptions
3. Test on physical devices
4. Submit to Google Play Store and Apple App Store

## Future Enhancements

### Planned Features
- **Watchlist**: Mark specific plates for alerts
- **Batch Processing**: Scan multiple images from gallery
- **Web Dashboard**: Desktop management interface
- **Advanced Analytics**: Usage statistics and insights
- **Team Collaboration**: Multi-user access and sharing

### Technical Improvements
- **Enhanced ML Models**: Better accuracy and speed
- **Edge Computing**: On-device processing for privacy
- **Real-time Sync**: Live updates across devices
- **API Integration**: Connect with DMV or law enforcement systems

## Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## License

This project is licensed under the MIT License - see the LICENSE file for details.

## Support

For support, email support@example.com or create an issue in the GitHub repository.

---

**License Plate Scanner & Logger** - Efficient vehicle tracking made simple.