const express = require('express');
const fs = require('fs').promises;
const path = require('path');
const cors = require('cors');

const app = express();
const PORT = process.env.PORT || 3001;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve static files from the current directory
app.use(express.static('.'));

// RSVP data file path
const RSVP_FILE = path.join(__dirname, 'rsvp-responses.json');

// Initialize RSVP file if it doesn't exist
async function initializeRSVPFile() {
    try {
        await fs.access(RSVP_FILE);
    } catch (error) {
        // File doesn't exist, create it
        await fs.writeFile(RSVP_FILE, JSON.stringify([], null, 2));
        console.log('Created rsvp-responses.json file');
    }
}

// Load existing RSVP responses
async function loadRSVPResponses() {
    try {
        const data = await fs.readFile(RSVP_FILE, 'utf8');
        return JSON.parse(data);
    } catch (error) {
        console.error('Error loading RSVP responses:', error);
        return [];
    }
}

// Save RSVP responses
async function saveRSVPResponses(responses) {
    try {
        await fs.writeFile(RSVP_FILE, JSON.stringify(responses, null, 2));
        console.log('RSVP responses saved successfully');
    } catch (error) {
        console.error('Error saving RSVP responses:', error);
        throw error;
    }
}

// POST endpoint to handle RSVP submissions
app.post('/api/rsvp', async (req, res) => {
    try {
        const { guestNames, partySize, foodPreferences, additionalNotes } = req.body;
        
        // Validate required fields
        if (!guestNames || !partySize) {
            return res.status(400).json({ 
                success: false, 
                message: 'Name(s) and party size are required' 
            });
        }

        // Create RSVP entry
        const rsvpEntry = {
            id: Date.now().toString(),
            timestamp: new Date().toISOString(),
            guestNames: guestNames.trim(),
            partySize: parseInt(partySize),
            foodPreferences: foodPreferences ? foodPreferences.trim() : '',
            additionalNotes: additionalNotes ? additionalNotes.trim() : '',
            ipAddress: req.ip || req.connection.remoteAddress
        };

        // Load existing responses
        const responses = await loadRSVPResponses();
        
        // Add new response
        responses.push(rsvpEntry);
        
        // Save updated responses
        await saveRSVPResponses(responses);
        
        console.log('New RSVP received:', rsvpEntry);
        
        res.json({ 
            success: true, 
            message: 'RSVP submitted successfully!',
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

// Start server
async function startServer() {
    await initializeRSVPFile();
    
    app.listen(PORT, () => {
        console.log(`RSVP Server running on http://localhost:${PORT}`);
        console.log(`Wedding website available at http://localhost:${PORT}/index.html`);
        console.log(`RSVP responses will be saved to: ${RSVP_FILE}`);
    });
}

startServer().catch(console.error);
