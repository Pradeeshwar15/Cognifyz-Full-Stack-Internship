const express = require('express');
const app = express();
const PORT = 3000;

// Set EJS as templating engine
app.set('view engine', 'ejs');

app.use(express.static('public'));

// Level 2 - Task 3 (Landing Page)
app.get('/', (req, res) => {
    res.render('home');
});

// Level 2 - Task 4 (Complex DOM & Validation)
app.get('/task4', (req, res) => {
    res.render('task4');
});

app.listen(PORT, () => {
    console.log(`Server running. Task 3: http://localhost:${PORT}/`);
    console.log(`Server running. Task 4: http://localhost:${PORT}/task4`);
});