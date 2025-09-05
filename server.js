const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const fs = require('fs').promises;
const fsSync = require('fs');
const path = require('path');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3000;

// Spotify API configuration
const SPOTIFY_CLIENT_ID = process.env.SPOTIFY_CLIENT_ID || 'your_spotify_client_id_here';
const SPOTIFY_CLIENT_SECRET = process.env.SPOTIFY_CLIENT_SECRET || 'your_spotify_client_secret_here';

console.log('Spotify Client ID:', SPOTIFY_CLIENT_ID ? 'Loaded' : 'Missing');
console.log('Spotify Client Secret:', SPOTIFY_CLIENT_SECRET ? 'Loaded' : 'Missing');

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

// Path to store music requests
const MUSIC_REQUESTS_FILE = path.join(__dirname, 'music-requests.json');

// Initialize music requests file if it doesn't exist
if (!fsSync.existsSync(MUSIC_REQUESTS_FILE)) {
    fsSync.writeFileSync(MUSIC_REQUESTS_FILE, JSON.stringify([], null, 2));
}

// Helper function to read music requests
function readMusicRequests() {
    try {
        const data = fsSync.readFileSync(MUSIC_REQUESTS_FILE, 'utf8');
        return JSON.parse(data);
    } catch (error) {
        console.error('Error reading music requests:', error);
        return [];
    }
}

// Helper function to write music requests
function writeMusicRequests(requests) {
    try {
        fsSync.writeFileSync(MUSIC_REQUESTS_FILE, JSON.stringify(requests, null, 2));
        return true;
    } catch (error) {
        console.error('Error writing music requests:', error);
        return false;
    }
}

// API Routes

// POST /api/music-request - Submit a new music request
app.post('/api/music-request', (req, res) => {
    const { songName, guestName, timestamp } = req.body;
    
    if (!songName || songName.trim() === '') {
        return res.status(400).json({ 
            success: false, 
            message: 'Song name is required' 
        });
    }

    const musicRequests = readMusicRequests();
    
    const newRequest = {
        id: Date.now().toString(),
        songName: songName.trim(),
        guestName: guestName ? guestName.trim() : 'Anonymous',
        timestamp: timestamp || new Date().toISOString(),
        submittedAt: new Date().toISOString()
    };

    musicRequests.push(newRequest);
    
    if (writeMusicRequests(musicRequests)) {
        console.log(`New music request: "${newRequest.songName}" from ${newRequest.guestName}`);
        res.json({ 
            success: true, 
            message: 'Music request submitted successfully!',
            request: newRequest
        });
    } else {
        res.status(500).json({ 
            success: false, 
            message: 'Failed to save music request' 
        });
    }
});

// GET /api/music-requests - Get all music requests (for admin access)
app.get('/api/music-requests', (req, res) => {
    const musicRequests = readMusicRequests();
    res.json({ 
        success: true, 
        requests: musicRequests,
        total: musicRequests.length
    });
});

// GET /api/music-requests/count - Get count of music requests
app.get('/api/music-requests/count', (req, res) => {
    const musicRequests = readMusicRequests();
    res.json({ 
        success: true, 
        count: musicRequests.length
    });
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
        const { guestNames, partySize, foodPreferences, additionalNotes, attending, reason, message } = req.body;
        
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
            rsvpEntry.reason = reason ? reason.trim() : '';
            rsvpEntry.message = message ? message.trim() : '';
        } else {
            rsvpEntry.foodPreferences = foodPreferences ? foodPreferences.trim() : '';
            rsvpEntry.additionalNotes = additionalNotes ? additionalNotes.trim() : '';
        }

        const responses = await loadRSVPResponses(attending);
        responses.push(rsvpEntry);
        await saveRSVPResponses(responses, attending);
        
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
        const data = await fs.readFile(GOING_FILE, 'utf8');
        const responses = JSON.parse(data);
        res.json({ success: true, responses });
    } catch (error) {
        console.error('Error loading going RSVPs:', error);
        res.json({ success: true, responses: [] });
    }
});

app.get('/api/rsvp-not-going', async (req, res) => {
    try {
        const data = await fs.readFile(NOT_GOING_FILE, 'utf8');
        const responses = JSON.parse(data);
        res.json({ success: true, responses });
    } catch (error) {
        console.error('Error loading not going RSVPs:', error);
        res.json({ success: true, responses: [] });
    }
});

// Root route - serve the wedding website
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'index.html'));
});

// Initialize RSVP files and start server
initializeRSVPFiles().then(() => {
    app.listen(PORT, () => {
        console.log(`🎵 Wedding website backend running on http://localhost:${PORT}`);
        console.log(`📁 Music requests will be saved to: ${MUSIC_REQUESTS_FILE}`);
        console.log(`📝 RSVP responses will be saved to: ${GOING_FILE} and ${NOT_GOING_FILE}`);
    });
});
