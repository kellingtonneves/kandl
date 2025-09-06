const express = require('express');
const bodyParser = require('body-parser');
const cors = require('cors');
const fs = require('fs');
const path = require('path');
const { google } = require('googleapis');
const axios = require('axios');
const archiver = require('archiver');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3000;

// Spotify API configuration
const SPOTIFY_CLIENT_ID = process.env.SPOTIFY_CLIENT_ID || 'your_spotify_client_id_here';
const SPOTIFY_CLIENT_SECRET = process.env.SPOTIFY_CLIENT_SECRET || 'your_spotify_client_secret_here';

// Google Sheets API configuration
const RSVP_GOING_SHEET_ID = process.env.RSVP_GOING_SHEET_ID;
const RSVP_NOT_GOING_SHEET_ID = process.env.RSVP_NOT_GOING_SHEET_ID;
const MUSIC_REQUESTS_SHEET_ID = process.env.MUSIC_REQUESTS_SHEET_ID;

console.log('Spotify Client ID:', SPOTIFY_CLIENT_ID ? 'Loaded' : 'Missing');
console.log('Spotify Client Secret:', SPOTIFY_CLIENT_SECRET ? 'Loaded' : 'Missing');
console.log('Google Sheets Service Account:', 'Configured');

// Initialize Google Sheets API with service account
const auth = new google.auth.GoogleAuth({
    keyFile: path.join(__dirname, 'home-assistant-467518-643d50545a96.json'),
    scopes: ['https://www.googleapis.com/auth/spreadsheets']
});
const sheets = google.sheets({ version: 'v4', auth });

// Google Sheets helper functions
async function appendToSheet(sheetId, range, values) {
    try {
        const response = await sheets.spreadsheets.values.append({
            spreadsheetId: sheetId,
            range: range,
            valueInputOption: 'USER_ENTERED',
            resource: {
                values: [values]
            }
        });
        console.log(`Successfully saved to Google Sheet ${sheetId}:`, values);
        return response.data;
    } catch (error) {
        console.error('Error appending to Google Sheet:', error);
        throw error;
    }
}

async function saveRSVPGoing(data) {
    try {
        const values = [
            data.id,
            data.timestamp,
            data.guestNames,
            data.partySize,
            data.accommodation,
            data.ipAddress,
            data.foodPreferences,
            data.additionalNotes
        ];
        await appendToSheet(RSVP_GOING_SHEET_ID, 'A:H', values);
        
        // Also save to JSON as backup
        const rsvpData = readRSVPGoing();
        rsvpData.push(data);
        writeRSVPGoing(rsvpData);
        
        return { success: true };
    } catch (error) {
        console.error('Error saving RSVP Going:', error);
        throw error;
    }
}

async function saveRSVPNotGoing(data) {
    try {
        const values = [
            data.id,
            data.timestamp,
            data.guestNames,
            data.reason,
            data.message
        ];
        await appendToSheet(RSVP_NOT_GOING_SHEET_ID, 'A:E', values);
        
        // Also save to JSON as backup
        const rsvpData = readRSVPNotGoing();
        rsvpData.push(data);
        writeRSVPNotGoing(rsvpData);
        
        return { success: true };
    } catch (error) {
        console.error('Error saving RSVP Not Going:', error);
        throw error;
    }
}

async function saveMusicRequest(data) {
    try {
        const values = [
            data.songName,
            data.guestName,
            data.timestamp
        ];
        await appendToSheet(MUSIC_REQUESTS_SHEET_ID, 'A:C', values);
        
        // Also save to JSON as backup
        const musicData = readMusicRequests();
        musicData.push(data);
        writeMusicRequests(musicData);
        
        return { success: true };
    } catch (error) {
        console.error('Error saving music request:', error);
        throw error;
    }
}

let spotifyToken = null;
let tokenExpiry = null;

// Get Spotify access token
async function getSpotifyToken() {
    if (spotifyToken && tokenExpiry && Date.now() < tokenExpiry) {
        return spotifyToken;
    }
    
    try {
        const response = await fetch('https://accounts.spotify.com/api/token', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/x-www-form-urlencoded',
                'Authorization': 'Basic ' + Buffer.from(SPOTIFY_CLIENT_ID + ':' + SPOTIFY_CLIENT_SECRET).toString('base64')
            },
            body: 'grant_type=client_credentials'
        });
        
        const data = await response.json();
        spotifyToken = data.access_token;
        tokenExpiry = Date.now() + (data.expires_in * 1000) - 60000; // Refresh 1 minute early
        
        return spotifyToken;
    } catch (error) {
        console.error('Error getting Spotify token:', error);
        return null;
    }
}

// Fallback song suggestions for when Spotify isn't configured
const fallbackSongs = [
    { name: "Can't Stop the Feeling", artist: "Justin Timberlake" },
    { name: "Uptown Funk", artist: "Mark Ronson ft. Bruno Mars" },
    { name: "Happy", artist: "Pharrell Williams" },
    { name: "I Gotta Feeling", artist: "Black Eyed Peas" },
    { name: "Dancing Queen", artist: "ABBA" },
    { name: "Mr. Brightside", artist: "The Killers" },
    { name: "Sweet Caroline", artist: "Neil Diamond" },
    { name: "Don't Stop Me Now", artist: "Queen" },
    { name: "September", artist: "Earth, Wind & Fire" },
    { name: "I Want It That Way", artist: "Backstreet Boys" },
    { name: "Crazy in Love", artist: "Beyoncé" },
    { name: "Love Shack", artist: "The B-52's" },
    { name: "Livin' on a Prayer", artist: "Bon Jovi" },
    { name: "Shake It Off", artist: "Taylor Swift" },
    { name: "Good as Hell", artist: "Lizzo" },
    { name: "Levitating", artist: "Dua Lipa" },
    { name: "Blinding Lights", artist: "The Weeknd" },
    { name: "As It Was", artist: "Harry Styles" },
    { name: "Anti-Hero", artist: "Taylor Swift" },
    { name: "Flowers", artist: "Miley Cyrus" },
    // Brazilian songs
    { name: "Garota de Ipanema", artist: "Tom Jobim" },
    { name: "Mas Que Nada", artist: "Jorge Ben Jor" },
    { name: "Aquarela do Brasil", artist: "Ary Barroso" },
    { name: "Chega de Saudade", artist: "Tom Jobim" },
    { name: "Corcovado", artist: "Tom Jobim" },
    { name: "Samba de Uma Nota Só", artist: "Tom Jobim" },
    { name: "Águas de Março", artist: "Tom Jobim" },
    { name: "Desafinado", artist: "Tom Jobim" },
    { name: "Wave", artist: "Tom Jobim" },
    { name: "Canta Canta Minha Gente", artist: "Martinho da Vila" }
];

// Search songs on Spotify
async function searchSpotify(query) {
    const token = await getSpotifyToken();
    if (!token) {
        console.log('No Spotify token available, using fallback suggestions');
        return searchFallback(query);
    }
    
    try {
        const response = await fetch(`https://api.spotify.com/v1/search?q=${encodeURIComponent(query)}&type=track&limit=10&market=US`, {
            headers: {
                'Authorization': 'Bearer ' + token
            }
        });
        
        const data = await response.json();
        
        if (data.tracks && data.tracks.items) {
            return data.tracks.items.map(track => ({
                name: track.name,
                artist: track.artists[0].name,
                display: `${track.name} - ${track.artists[0].name}`
            }));
        }
        
        return searchFallback(query);
    } catch (error) {
        console.error('Error searching Spotify:', error);
        return searchFallback(query);
    }
}

// Fallback search function
function searchFallback(query) {
    const lowerQuery = query.toLowerCase();
    return fallbackSongs
        .filter(song => 
            song.name.toLowerCase().includes(lowerQuery) || 
            song.artist.toLowerCase().includes(lowerQuery)
        )
        .slice(0, 8)
        .map(song => ({
            name: song.name,
            artist: song.artist,
            display: `${song.name} - ${song.artist}`
        }));
}

// Middleware
app.use(cors());
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));

// Serve static files (your wedding website)
app.use(express.static('.'));

// JSON backup file paths
const MUSIC_REQUESTS_FILE = path.join(__dirname, 'music-requests.json');
const RSVP_GOING_FILE = path.join(__dirname, 'rsvp-going.json');
const RSVP_NOT_GOING_FILE = path.join(__dirname, 'rsvp-not-going.json');

// Initialize JSON backup files if they don't exist
if (!fs.existsSync(MUSIC_REQUESTS_FILE)) {
    fs.writeFileSync(MUSIC_REQUESTS_FILE, JSON.stringify([], null, 2));
}
if (!fs.existsSync(RSVP_GOING_FILE)) {
    fs.writeFileSync(RSVP_GOING_FILE, JSON.stringify([], null, 2));
}
if (!fs.existsSync(RSVP_NOT_GOING_FILE)) {
    fs.writeFileSync(RSVP_NOT_GOING_FILE, JSON.stringify([], null, 2));
}

// Helper functions for JSON backup files
function readMusicRequests() {
    try {
        const data = fs.readFileSync(MUSIC_REQUESTS_FILE, 'utf8');
        return JSON.parse(data);
    } catch (error) {
        console.error('Error reading music requests:', error);
        return [];
    }
}

function writeMusicRequests(requests) {
    try {
        fs.writeFileSync(MUSIC_REQUESTS_FILE, JSON.stringify(requests, null, 2));
        return true;
    } catch (error) {
        console.error('Error writing music requests:', error);
        return false;
    }
}

function readRSVPGoing() {
    try {
        const data = fs.readFileSync(RSVP_GOING_FILE, 'utf8');
        return JSON.parse(data);
    } catch (error) {
        console.error('Error reading RSVP going:', error);
        return [];
    }
}

function writeRSVPGoing(responses) {
    try {
        fs.writeFileSync(RSVP_GOING_FILE, JSON.stringify(responses, null, 2));
        return true;
    } catch (error) {
        console.error('Error writing RSVP going:', error);
        return false;
    }
}

function readRSVPNotGoing() {
    try {
        const data = fs.readFileSync(RSVP_NOT_GOING_FILE, 'utf8');
        return JSON.parse(data);
    } catch (error) {
        console.error('Error reading RSVP not going:', error);
        return [];
    }
}

function writeRSVPNotGoing(responses) {
    try {
        fs.writeFileSync(RSVP_NOT_GOING_FILE, JSON.stringify(responses, null, 2));
        return true;
    } catch (error) {
        console.error('Error writing RSVP not going:', error);
        return false;
    }
}

// API Routes

// POST /api/music-request - Submit a new music request
app.post('/api/music-request', async (req, res) => {
    const { songName, guestName, timestamp } = req.body;
    
    if (!songName || songName.trim() === '') {
        return res.status(400).json({ 
            success: false, 
            message: 'Song name is required' 
        });
    }

    const newRequest = {
        songName: songName.trim(),
        guestName: guestName ? guestName.trim() : 'Anonymous',
        timestamp: timestamp || new Date().toISOString()
    };

    try {
        await saveMusicRequest(newRequest);
        console.log(`New music request: "${newRequest.songName}" from ${newRequest.guestName}`);
        res.json({ 
            success: true, 
            message: 'Music request submitted successfully!',
            request: newRequest
        });
    } catch (error) {
        console.error('Error saving music request to Google Sheets:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to save music request'
        });
    }
});

// GET /api/music-requests - Get all music requests (for admin access)
app.get('/api/music-requests', async (req, res) => {
    try {
        const response = await sheets.spreadsheets.values.get({
            spreadsheetId: MUSIC_REQUESTS_SHEET_ID,
            range: 'A:C'
        });
        
        const rows = response.data.values || [];
        const requests = rows.slice(1).map(row => ({
            songName: row[0] || '',
            guestName: row[1] || '',
            timestamp: row[2] || ''
        }));
        
        res.json({ 
            success: true, 
            requests: requests 
        });
    } catch (error) {
        console.error('Error reading music requests from Google Sheets:', error);
        // Fallback to JSON backup file
        const musicRequests = readMusicRequests();
        res.json({ 
            success: true, 
            requests: musicRequests 
        });
    }
});

// GET /api/music-requests/count - Get count of music requests
app.get('/api/music-requests/count', async (req, res) => {
    try {
        const response = await sheets.spreadsheets.values.get({
            spreadsheetId: MUSIC_REQUESTS_SHEET_ID,
            range: 'A:C'
        });
        
        const rows = response.data.values || [];
        const count = Math.max(0, rows.length - 1); // Subtract 1 for header row
        
        res.json({ 
            success: true, 
            count: count 
        });
    } catch (error) {
        console.error('Error reading music requests count from Google Sheets:', error);
        // Fallback to JSON backup file
        const musicRequests = readMusicRequests();
        res.json({ 
            success: true, 
            count: musicRequests.length 
        });
    }
});

// GET /api/search-songs - Search songs using Spotify API
app.get('/api/search-songs', async (req, res) => {
    const query = req.query.q;
    
    if (!query || query.length < 2) {
        return res.json([]);
    }
    
    try {
        const results = await searchSpotify(query);
        res.json(results);
    } catch (error) {
        console.error('Search error:', error);
        res.status(500).json({ error: 'Search failed' });
    }
});

// RSVP data file paths
const GOING_FILE = path.join(__dirname, 'rsvp-going.json');
const NOT_GOING_FILE = path.join(__dirname, 'rsvp-not-going.json');

// Initialize RSVP files if they don't exist
async function initializeRSVPFiles() {
    try {
        await fs.access(GOING_FILE);
    } catch (error) {
        await fs.writeFile(GOING_FILE, JSON.stringify([], null, 2));
        console.log('Created rsvp-going.json file');
    }
    
    try {
        await fs.access(NOT_GOING_FILE);
    } catch (error) {
        await fs.writeFile(NOT_GOING_FILE, JSON.stringify([], null, 2));
        console.log('Created rsvp-not-going.json file');
    }
}

// Helper functions for RSVP
async function loadRSVPResponses(attending = 'yes') {
    try {
        const filePath = attending === 'no' ? NOT_GOING_FILE : GOING_FILE;
        const data = await fs.readFile(filePath, 'utf8');
        return JSON.parse(data);
    } catch (error) {
        console.error('Error loading RSVP responses:', error);
        return [];
    }
}

async function saveRSVPResponses(responses, attending = 'yes') {
    try {
        const filePath = attending === 'no' ? NOT_GOING_FILE : GOING_FILE;
        await fs.writeFile(filePath, JSON.stringify(responses, null, 2));
        return true;
    } catch (error) {
        console.error('Error saving RSVP responses:', error);
        return false;
    }
}

// RSVP API endpoints
app.post('/api/rsvp', async (req, res) => {
    try {
        const { guestNames, partySize, accommodation, foodPreferences, additionalNotes, attending, reason, message } = req.body;
        
        if (!guestNames || (!partySize && partySize !== 0)) {
            return res.status(400).json({ 
                success: false, 
                message: 'Name(s) and party size are required' 
            });
        }

        const rsvpEntry = {
            id: Date.now().toString(),
            timestamp: new Date().toISOString(),
            guestNames: guestNames.trim(),
            attending: attending || 'yes',
            partySize: parseInt(partySize),
            ipAddress: req.ip || req.connection.remoteAddress
        };

        if (attending === 'no') {
            const notGoingData = {
                id: rsvpEntry.id,
                timestamp: rsvpEntry.timestamp,
                guestNames: rsvpEntry.guestNames,
                reason: reason ? reason.trim() : '',
                message: message ? message.trim() : ''
            };
            await saveRSVPNotGoing(notGoingData);
        } else {
            const goingData = {
                id: rsvpEntry.id,
                timestamp: rsvpEntry.timestamp,
                guestNames: rsvpEntry.guestNames,
                partySize: rsvpEntry.partySize,
                accommodation: accommodation === 'airbnb-retreat' ? 'Airbnb Retreat' : 'Own Arrangements',
                ipAddress: rsvpEntry.ipAddress,
                foodPreferences: foodPreferences ? foodPreferences.trim() : '',
                additionalNotes: additionalNotes ? additionalNotes.trim() : ''
            };
            await saveRSVPGoing(goingData);
        }
        
        console.log('New RSVP received:', rsvpEntry);
        
        res.json({ 
            success: true, 
            message: attending === 'no' ? 'Response submitted successfully!' : 'RSVP submitted successfully!',
            id: rsvpEntry.id
        });
        
    } catch (error) {
        console.error('Error processing RSVP:', error);
        res.status(500).json({ 
            success: false, 
            message: 'Server error. Please try again later.' 
        });
    }
});

app.get('/api/rsvp-going', async (req, res) => {
    try {
        const response = await sheets.spreadsheets.values.get({
            spreadsheetId: RSVP_GOING_SHEET_ID,
            range: 'A:H'
        });
        
        const rows = response.data.values || [];
        const responses = rows.slice(1).map(row => ({
            id: row[0] || '',
            timestamp: row[1] || '',
            guestNames: row[2] || '',
            partySize: parseInt(row[3]) || 0,
            accommodation: row[4] || '',
            ipAddress: row[5] || '',
            foodPreferences: row[6] || '',
            additionalNotes: row[7] || ''
        }));
        
        res.json({ success: true, responses });
    } catch (error) {
        console.error('Error reading RSVP going from Google Sheets:', error);
        // Fallback to JSON backup file
        const goingResponses = readRSVPGoing();
        res.json({ success: true, responses: goingResponses });
    }
});

app.get('/api/rsvp-not-going', async (req, res) => {
    try {
        const response = await sheets.spreadsheets.values.get({
            spreadsheetId: RSVP_NOT_GOING_SHEET_ID,
            range: 'A:E'
        });
        
        const rows = response.data.values || [];
        const responses = rows.slice(1).map(row => ({
            id: row[0] || '',
            timestamp: row[1] || '',
            guestNames: row[2] || '',
            reason: row[3] || '',
            message: row[4] || ''
        }));
        
        res.json({ success: true, responses });
    } catch (error) {
        console.error('Error reading RSVP not going from Google Sheets:', error);
        // Fallback to JSON backup file
        const notGoingResponses = readRSVPNotGoing();
        res.json({ success: true, responses: notGoingResponses });
    }
});

// Download all backup files as ZIP
app.get('/api/download-all-backups', (req, res) => {
    const archive = archiver('zip', {
        zlib: { level: 9 } // Maximum compression
    });
    
    const timestamp = new Date().toISOString().replace(/[:.]/g, '-').split('T')[0];
    const filename = `wedding-backups-${timestamp}.zip`;
    
    res.setHeader('Content-Type', 'application/zip');
    res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
    
    archive.pipe(res);
    
    // Add each backup file to the archive if it exists
    const backupFiles = [
        { file: MUSIC_REQUESTS_FILE, name: 'music-requests.json' },
        { file: RSVP_GOING_FILE, name: 'rsvp-going.json' },
        { file: RSVP_NOT_GOING_FILE, name: 'rsvp-not-going.json' }
    ];
    
    backupFiles.forEach(({ file, name }) => {
        if (fs.existsSync(file)) {
            archive.file(file, { name });
        }
    });
    
    archive.finalize();
});

// Root route - serve the wedding website
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'index.html'));
});

// Start server
app.listen(PORT, () => {
    console.log(`🎵 Wedding website backend running on http://localhost:${PORT}`);
    console.log(`📊 Music requests will be saved to Google Sheets: ${MUSIC_REQUESTS_SHEET_ID}`);
    console.log(`📝 RSVP Going responses will be saved to Google Sheets: ${RSVP_GOING_SHEET_ID}`);
    console.log(`📝 RSVP Not Going responses will be saved to Google Sheets: ${RSVP_NOT_GOING_SHEET_ID}`);
});
