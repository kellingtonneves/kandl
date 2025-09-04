const express = require('express');
const fs = require('fs').promises;
const path = require('path');
const cors = require('cors');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3001;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve static files from the current directory
app.use(express.static('.'));

// RSVP data file paths
const GOING_FILE = path.join(__dirname, 'rsvp-going.json');
const NOT_GOING_FILE = path.join(__dirname, 'rsvp-not-going.json');

// Initialize RSVP files if they don't exist
async function initializeRSVPFiles() {
    try {
        await fs.access(GOING_FILE);
    } catch (error) {
        // File doesn't exist, create it
        await fs.writeFile(GOING_FILE, JSON.stringify([], null, 2));
        console.log('Created rsvp-going.json file');
    }
    
    try {
        await fs.access(NOT_GOING_FILE);
    } catch (error) {
        // File doesn't exist, create it
        await fs.writeFile(NOT_GOING_FILE, JSON.stringify([], null, 2));
        console.log('Created rsvp-not-going.json file');
    }
}

// Load existing RSVP responses
async function loadRSVPResponses(attending) {
    const filePath = attending === 'no' ? NOT_GOING_FILE : GOING_FILE;
    try {
        const data = await fs.readFile(filePath, 'utf8');
        return JSON.parse(data);
    } catch (error) {
        console.error(`Error loading RSVP responses from ${filePath}:`, error);
        return [];
    }
}

// Save RSVP responses
async function saveRSVPResponses(responses, attending) {
    const filePath = attending === 'no' ? NOT_GOING_FILE : GOING_FILE;
    try {
        await fs.writeFile(filePath, JSON.stringify(responses, null, 2));
        console.log(`RSVP responses saved successfully to ${filePath}`);
    } catch (error) {
        console.error(`Error saving RSVP responses to ${filePath}:`, error);
        throw error;
    }
}

// POST endpoint to handle RSVP submissions
app.post('/api/rsvp', async (req, res) => {
    try {
        const { guestNames, partySize, foodPreferences, additionalNotes, attending, reason, message } = req.body;
        
        // Validate required fields
        if (!guestNames || (!partySize && partySize !== 0)) {
            return res.status(400).json({ 
                success: false, 
                message: 'Name(s) and party size are required' 
            });
        }

        // Create RSVP entry with attending status
        const rsvpEntry = {
            id: Date.now().toString(),
            timestamp: new Date().toISOString(),
            guestNames: guestNames.trim(),
            attending: attending || 'yes', // Default to 'yes' for backward compatibility
            partySize: parseInt(partySize),
            ipAddress: req.ip || req.connection.remoteAddress
        };

        // Add fields based on attending status
        if (attending === 'no') {
            // Not going - add reason and message fields
            rsvpEntry.reason = reason ? reason.trim() : '';
            rsvpEntry.message = message ? message.trim() : '';
        } else {
            // Going - add food preferences and additional notes
            rsvpEntry.foodPreferences = foodPreferences ? foodPreferences.trim() : '';
            rsvpEntry.additionalNotes = additionalNotes ? additionalNotes.trim() : '';
        }

        // Load existing responses from appropriate file
        const responses = await loadRSVPResponses(attending);
        
        // Add new response
        responses.push(rsvpEntry);
        
        // Save updated responses to appropriate file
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

// GET endpoint to view all RSVP responses (for admin use)
app.get('/api/rsvp/all', async (req, res) => {
    try {
        const responses = await loadRSVPResponses();
        res.json({ 
            success: true, 
            count: responses.length,
            responses: responses 
        });
    } catch (error) {
        console.error('Error fetching RSVP responses:', error);
        res.status(500).json({ 
            success: false, 
            message: 'Error fetching responses' 
        });
    }
});

// GET endpoint for basic stats
app.get('/api/rsvp/stats', async (req, res) => {
    try {
        const responses = await loadRSVPResponses();
        const totalResponses = responses.length;
        const totalGuests = responses.reduce((sum, rsvp) => sum + rsvp.partySize, 0);
        
        res.json({ 
            success: true, 
            stats: {
                totalResponses,
                totalGuests,
                lastUpdated: new Date().toISOString()
            }
        });
    } catch (error) {
        console.error('Error fetching RSVP stats:', error);
        res.status(500).json({ 
            success: false, 
            message: 'Error fetching stats' 
        });
    }
});

// Admin API endpoints
app.get('/api/music-requests', async (req, res) => {
    try {
        const data = await fs.readFile('music-requests.json', 'utf8');
        const requests = JSON.parse(data);
        res.json({ success: true, requests });
    } catch (error) {
        console.error('Error loading music requests:', error);
        res.json({ success: true, requests: [] });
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

// Music request submission endpoint
app.post('/api/music-request', async (req, res) => {
    try {
        const { songName, guestName, timestamp } = req.body;
        
        if (!songName) {
            return res.status(400).json({ 
                success: false, 
                message: 'Song name is required' 
            });
        }

        const musicRequest = {
            songName,
            guestName: guestName || 'Anonymous',
            timestamp: timestamp || new Date().toISOString()
        };

        // Read existing requests
        let requests = [];
        try {
            const data = await fs.readFile('music-requests.json', 'utf8');
            requests = JSON.parse(data);
        } catch (error) {
            // File doesn't exist yet, start with empty array
            console.log('Creating new music-requests.json file');
        }

        // Add new request
        requests.push(musicRequest);

        // Save back to file
        await fs.writeFile('music-requests.json', JSON.stringify(requests, null, 2));

        res.json({ 
            success: true, 
            message: 'Music request saved successfully' 
        });

    } catch (error) {
        console.error('Error saving music request:', error);
        res.status(500).json({ 
            success: false, 
            message: 'Error saving music request' 
        });
    }
});

// Spotify API configuration
const SPOTIFY_CLIENT_ID = process.env.SPOTIFY_CLIENT_ID;
const SPOTIFY_CLIENT_SECRET = process.env.SPOTIFY_CLIENT_SECRET;

let spotifyToken = null;
let tokenExpiry = null;

// Get Spotify access token
async function getSpotifyToken() {
    if (spotifyToken && tokenExpiry && Date.now() < tokenExpiry) {
        return spotifyToken;
    }
    
    if (!SPOTIFY_CLIENT_ID || !SPOTIFY_CLIENT_SECRET) {
        console.log('Spotify credentials not found, using fallback');
        return null;
    }
    
    try {
        console.log('Getting Spotify token...');
        const response = await fetch('https://accounts.spotify.com/api/token', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/x-www-form-urlencoded',
                'Authorization': 'Basic ' + Buffer.from(SPOTIFY_CLIENT_ID + ':' + SPOTIFY_CLIENT_SECRET).toString('base64')
            },
            body: 'grant_type=client_credentials'
        });
        
        const data = await response.json();
        console.log('Spotify token response:', data.access_token ? 'Token received' : 'No token');
        
        if (data.access_token) {
            spotifyToken = data.access_token;
            tokenExpiry = Date.now() + (data.expires_in * 1000) - 60000;
            return spotifyToken;
        } else {
            console.error('Spotify token error:', data);
            return null;
        }
    } catch (error) {
        console.error('Error getting Spotify token:', error);
        return null;
    }
}

// Search songs on Spotify
async function searchSpotify(query) {
    console.log(`Searching for: "${query}"`);
    const token = await getSpotifyToken();
    if (!token) {
        console.log('No token available, using fallback');
        return searchFallback(query);
    }
    
    try {
        console.log('Making Spotify API request...');
        const response = await fetch(`https://api.spotify.com/v1/search?q=${encodeURIComponent(query)}&type=track&limit=10&market=US`, {
            headers: {
                'Authorization': 'Bearer ' + token
            }
        });
        
        const data = await response.json();
        console.log('Spotify API response status:', response.status);
        
        if (data.tracks && data.tracks.items && data.tracks.items.length > 0) {
            console.log(`Found ${data.tracks.items.length} tracks from Spotify`);
            return data.tracks.items.map(track => ({
                title: track.name,
                artist: track.artists[0].name
            }));
        }
        
        console.log('No tracks found in Spotify response, using fallback');
        return searchFallback(query);
    } catch (error) {
        console.error('Error searching Spotify:', error);
        return searchFallback(query);
    }
}

// Fallback search function
function searchFallback(query) {
    const fallbackSongs = [
        { title: "Can't Stop the Feeling", artist: "Justin Timberlake" },
        { title: "Uptown Funk", artist: "Mark Ronson ft. Bruno Mars" },
        { title: "Happy", artist: "Pharrell Williams" },
        { title: "Dancing Queen", artist: "ABBA" },
        { title: "Don't Stop Me Now", artist: "Queen" },
        { title: "September", artist: "Earth, Wind & Fire" },
        { title: "I Want It That Way", artist: "Backstreet Boys" },
        { title: "Shake It Off", artist: "Taylor Swift" },
        { title: "Levitating", artist: "Dua Lipa" },
        { title: "Blinding Lights", artist: "The Weeknd" },
        { title: "Garota de Ipanema", artist: "Tom Jobim" },
        { title: "Mas Que Nada", artist: "Jorge Ben Jor" },
        { title: "Boate Azul", artist: "Chrystian & Ralf" },
        { title: "Sinônimos", artist: "Chitãozinho & Xororó" }
    ];
    
    const lowerQuery = query.toLowerCase();
    return fallbackSongs
        .filter(song => 
            song.title.toLowerCase().includes(lowerQuery) || 
            song.artist.toLowerCase().includes(lowerQuery)
        )
        .slice(0, 5);
}

// Song search API endpoint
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

// Start server
async function startServer() {
    app.listen(PORT, async () => {
        console.log(`RSVP server running on http://localhost:${PORT}`);
        await initializeRSVPFiles();
        console.log(`Wedding website available at http://localhost:${PORT}/index.html`);
        console.log(`RSVP responses will be saved to: ${GOING_FILE} and ${NOT_GOING_FILE}`);
    });
}

startServer().catch(console.error);
