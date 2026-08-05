require('dotenv').config();

//all the modules necessary to make app run
const express = require('express');
const { engine } = require('express-handlebars');
const session = require('express-session');
const randomStr = require('randomstring');
const path = require('path');
const fs = require('fs');
const mongoose = require('mongoose');
const connectMongo = require('connect-mongo');

const MongoStore = connectMongo.default || connectMongo;

const Book = require('./models/Book');
const Client = require('./models/Client');

var strRandom = randomStr.generate();

const app = express();
const PORT = 3000;

mongoose.connect(process.env.MONGO_URI)
    .then(() => console.log('Successfully connected to MongoDB Atlas!'))
    .catch(err => console.error('MongoDB connection error:', err));

//Using handlebars as the view engine
app.engine('handlebars', engine());
app.set('view engine', 'handlebars');
app.set('views', path.join(__dirname, 'views'));

//Middleware to serve my static files
app.use(express.static(path.join(__dirname, 'public')));

//Middleware to parse data from forms
app.use(express.urlencoded({ extended: true}));

app.set('trust proxy', 1);

//Configuring Express Session (web session and cookies)
app.use(session({
    cookieName: "MySession",
    secret: strRandom,
    resave: true,
    saveUninitialized: true,
    cookie: { maxAge: 3000 * 60, path: '/' },
    store: MongoStore.create({
        mongoUrl: process.env.MONGO_URI
    })
}));

//Render the landing page
app.get('/', (req, res) => {
    res.render('landing');
});

//Render the login page
app.get('/login', (req, res) => {
    res.render('login');
});

//POST route to handle login validation
app.post('/login', (req, res) => {
    const { email, password } = req.body;
    const users = JSON.parse(fs.readFileSync(path.join(__dirname, 'users.json'), 'utf-8'));
    
    if (users[email] && users[email] === password) {
        //Save the user data to their session cookie
        req.session.user = {
            email: email,
        };
        req.session.save((err) => {
            if (err) {
                console.error("Session save error:", err);
                return res.render('login', { error: "Server error saving session. Please try again." });
            }
            res.redirect('/dashboard');
        });
    } else {
        //Invalid crendentials rerenders login page and displays error
        res.render('login', { error: "Invalid credentials. Please try again." });
    }
});

//Dashboard page protected by Session
app.get('/dashboard', async (req, res) => {
    //check if the session cookie exists
    if(!req.session.user) {
        return res.redirect('/');
    }

    try {
        let currentClient = await Client.findOne({ username: req.session.user.email }).populate('IDBooksBorrowed');

        const allClients = await Client.find({});
        let allBorrowedBookIds = [];

        allClients.forEach(client => {
            if (client.IDBooksBorrowed && client.IDBooksBorrowed.length > 0) {
                // Convert ObjectIds to strings and push them into our master list
                const stringIds = client.IDBooksBorrowed.map(id => id.toString());
                allBorrowedBookIds.push(...stringIds);
            }
        });
        
        const allBooks = await Book.find({});

        const availableBooks = allBooks.filter(book => !allBorrowedBookIds.includes(book._id.toString()));

        const myBorrowedBooks = currentClient.IDBooksBorrowed || [];

        res.render('dashboard', {
            userEmail: req.session.user.email,
            availableBooks: availableBooks.map(b => b.toObject()),
            borrowedBooks: myBorrowedBooks.map(b => b.toObject ? b.toObject(): b)
    });
    } catch (error) {
        console.error(error);
        res.status(500).send("Database error occured");
    }
});

app.post('/borrow', async (req, res) => {
    if (!req.session || !req.session.user) {
        console.log("FAILED: No session found!");
        return res.redirect('/');
    }

    let selectedBooks = req.body.book;

    if (!selectedBooks) return res.redirect('/dashboard');

    if(!Array.isArray(selectedBooks)) selectedBooks = [selectedBooks];

    try {
        const booksToBorrow = await Book.find({ title: { $in: selectedBooks} });
        const bookIds = booksToBorrow.map(book => book._id);

        await Client.findOneAndUpdate(
            { username: req.session.user.email },
            { $addToSet: { IDBooksBorrowed: { $each: bookIds } } }
        );

        await Book.updateMany(
            { _id: { $in: bookIds } },
            { $set: { available: false } }
        );

        res.redirect('/dashboard');
    } catch (error) {
        console.error("Borrow Error:", error);
        res.status(500).send("an error occured while borrowing.");
    }
});

app.post('/return', async (req, res) => {
    if (!req.session || !req.session.user) {
        return res.redirect('/');
    }

    let returnedBooks = req.body.book;

    if(!returnedBooks) return res.redirect('/dashboard');

    if(!Array.isArray(returnedBooks)) { returnedBooks = [returnedBooks]; }

    try {
        const booksToReturn = await Book.find({ title: { $in: returnedBooks } });
        const bookIds = booksToReturn.map(book => book._id);

        await Client.findOneAndUpdate(
            { username: req.session.user.email },
            { $pullAll: { IDBooksBorrowed: bookIds } }
        );

        res.redirect('dashboard');
    } catch (error) {
        console.error("Return Error:", error);
        res.status(500).send("An error occured while returning.");
    }
});

app.get('/logout', (req, res) => {
    req.session.destroy(err => {
        res.redirect('/');
    });
});

//Start server
app.listen(PORT, () => {
    console.log(`Server is successfully running!`);
    console.log(`Visit: http://localhost:${PORT}`);
});

module.exports = app;