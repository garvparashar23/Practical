const express = require('express');
const session = require('express-session');
const mongoose = require('mongoose');

// Connect to MongoDB
mongoose.connect('mongodb://localhost:27017/ids_database').then(() => {
    console.log('Successfully connected to MongoDB.');
}).catch((err) => {
    console.error('MongoDB connection error:', err);
});

const app = express();
const PORT = 3000;

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use(session({
    secret: 'my-super-secret-key',
    resave: false,
    saveUninitialized: false,
    cookie: {
        secure: false,
        maxAge: 1000 * 60 * 60 * 24
    }
}));

const USER = {
    username: 'admin',
    password: '1234'
};

const requireAuth = (req, res, next) => {
    if (req.session && req.session.user) {
        next();
    } else {
        res.status(401).send('Unauthorized: Please login first');
    }
};

app.post('/login', (req, res) => {
    const { username, password } = req.body;

    if (username === USER.username && password === USER.password) {
        req.session.user = { username: USER.username };
        res.send('Login Successful');
    } else {
        res.send('Invalid Credentials');
    }
});

app.get('/dashboard', requireAuth, (req, res) => {
    res.send(`Welcome to your dashboard, ${req.session.user.username}!`);
});

app.get('/logout', (req, res) => {
    req.session.destroy(err => {
        if (err) {
            return res.status(500).send('Error logging out');
        }
        res.send('Logged out successfully');
    });
});

app.listen(PORT, () => {
    console.log(`Server is running on http://localhost:${PORT}`);
});
