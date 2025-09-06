# Google Sheets API Setup Guide

## Step 1: Create Google Cloud Project
1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Click "Select a project" → "New Project"
3. Name your project (e.g., "Wedding Website")
4. Click "Create"

## Step 2: Enable Google Sheets API
1. In the Google Cloud Console, go to "APIs & Services" → "Library"
2. Search for "Google Sheets API"
3. Click on it and press "Enable"

## Step 3: Create Service Account
1. Go to "APIs & Services" → "Credentials"
2. Click "Create Credentials" → "Service Account"
3. Name your service account (e.g., "sheets-service-account")
4. Click "Create and Continue"
5. Skip role assignment (click "Continue")
6. Click "Done"

## Step 4: Generate Service Account Key
1. Click on your newly created service account
2. Go to "Keys" tab
3. Click "Add Key" → "Create new key"
4. Choose "JSON" format
5. Download the JSON file and save it as `home-assistant-467518-643d50545a96.json` in your project root

## Step 5: Share Sheets with Service Account
For each of your Google Sheets, you need to share them with your service account:

### RSVP Going Sheet:
- Open: https://docs.google.com/spreadsheets/d/19luc6b2CUmxrvav3QCfdrBBsvxOr8OUTqb-4EU4xDRw/edit
- Click "Share" → Enter your service account email (found in the JSON file as "client_email")
- Set permission to "Editor"
- Add headers in row 1: `id | timestamp | guestNames | partySize | accommodation | ipAddress | foodPreferences | additionalNotes`

### RSVP Not Going Sheet:
- Open: https://docs.google.com/spreadsheets/d/1zhbrY1wNEhycXfrCAB4LV920cPngehgJ1ybNvXjMrsc/edit
- Click "Share" → Enter your service account email (found in the JSON file as "client_email")
- Set permission to "Editor"
- Add headers in row 1: `id | timestamp | guestNames | reason | message`

### Music Requests Sheet:
- Open: https://docs.google.com/spreadsheets/d/1ECO1UB8F1jDtooF6ZgM_CAHkiRtYy5tOkNndR1kgwKY/edit
- Click "Share" → Enter your service account email (found in the JSON file as "client_email")
- Set permission to "Editor"
- Add headers in row 1: `songName | guestName | timestamp`

## Step 6: Update .env File
Add the Google Sheets IDs to your `.env` file:

```
RSVP_GOING_SHEET_ID=19luc6b2CUmxrvav3QCfdrBBsvxOr8OUTqb-4EU4xDRw
RSVP_NOT_GOING_SHEET_ID=1zhbrY1wNEhycXfrCAB4LV920cPngehgJ1ybNvXjMrsc
MUSIC_REQUESTS_SHEET_ID=1ECO1UB8F1jDtooF6ZgM_CAHkiRtYy5tOkNndR1kgwKY
```

## Step 7: Restart Server
After updating the .env file, restart your server:
```bash
node server.js
```

## Testing
Once set up, your wedding website will automatically save:
- RSVP responses to the appropriate Google Sheets
- Music requests to the Music Requests sheet
- All data will be timestamped and organized
- Data is saved both to Google Sheets and local JSON files as backup

## Troubleshooting
- Make sure sheets are shared with your service account email with Editor permissions
- Verify Google Sheets IDs are correct in .env file
- Check that the service account JSON file is in your project root
- Check Google Cloud Console for API usage/errors
- Ensure Google Sheets API is enabled in your project
