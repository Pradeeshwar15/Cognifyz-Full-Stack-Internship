const express = require('express');
const bodyParser = require('body-parser');
const cors = require('cors');
const app = express();
const PORT = 5000;

// Middleware
app.use(cors());
app.use(bodyParser.json());
// Serve the frontend files automatically
app.use(express.static('public')); 

// --- MOCK DATABASE (Task 5 Requirement) ---
// We use this temporary list to test the API before adding MongoDB
let interns = [
    { id: 1, name: "Nanba One", role: "Full Stack", status: "Active" },
    { id: 2, name: "Nanba Two", role: "AI Engineer", status: "Pending" }
];

// --- API ENDPOINTS ---

// 1. GET: Read all interns
app.get('/api/interns', (req, res) => {
    res.json(interns);
});

// 2. POST: Add a new intern
app.post('/api/interns', (req, res) => {
    const newIntern = {
        id: Date.now(), // Generate a unique ID
        name: req.body.name,
        role: req.body.role,
        status: "Active"
    };
    interns.push(newIntern);
    res.json({ message: "Success!", intern: newIntern });
});

// 3. DELETE: Remove an intern
app.delete('/api/interns/:id', (req, res) => {
    const id = parseInt(req.params.id);
    interns = interns.filter(i => i.id !== id);
    res.json({ message: "Deleted successfully" });
});

// Start the Server
app.listen(PORT, () => {
    console.log(`Server is running at http://localhost:${PORT}`);
});