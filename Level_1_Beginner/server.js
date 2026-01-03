const express = require('express');
const bodyParser = require('body-parser');
const app = express();
const PORT = 3000;

// Middleware
app.use(bodyParser.urlencoded({ extended: true }));
app.use(express.static('public')); // Allow serving static files if needed
app.set('view engine', 'ejs');

// TEMPORARY STORAGE (Task Requirement)
// In a real app, this would be a database.
const temporaryStorage = [];

// 1. Route to show the form
app.get('/', (req, res) => {
    res.render('index', { 
        message: null, 
        error: null,
        data: temporaryStorage // Pass stored data to view to prove it's saved
    });
});

// 2. Route to handle submission with SERVER-SIDE VALIDATION
app.post('/submit', (req, res) => {
    const { name, email, password, age } = req.body;
    let error = null;

    // --- SERVER-SIDE VALIDATION ---
    if (!name || name.length < 3) {
        error = "Server says: Name must be at least 3 characters long.";
    } else if (!email.includes('@')) {
        error = "Server says: Invalid email address.";
    } else if (password.length < 6) {
        error = "Server says: Password is too weak (min 6 chars).";
    } else if (age < 18) {
        error = "Server says: You must be 18+ to register.";
    }

    // If validation fails, stop and send error back
    if (error) {
        return res.render('index', { 
            message: null, 
            error: error,
            data: temporaryStorage 
        });
    }

    // If validation passes, SAVE TO STORAGE
    const newUser = {
        name: name,
        email: email,
        age: age,
        id: Date.now() // specific ID
    };
    
    temporaryStorage.push(newUser);
    console.log("Current Storage:", temporaryStorage);

    // Render success
    res.render('index', { 
        message: `Success! User ${name} added to temporary storage.`, 
        error: null,
        data: temporaryStorage
    });
});

app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
});