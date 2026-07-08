//all the modules necessary to make app run
const express = require('express');
const { engine } = require('express-handlebars');
const session = require('express-session');
const randomStr = require('randomstring');
const path = require('path');
const fs = require('fs');

var strRandom = randomStr.generate();

const app = express();
const PORT = 3000;

//Using handlebars as the view engine
app.engine('handlebars', engine());
app.set('view engine', 'handlebars');
app.set('views', path.join(__dirname, 'views'));

//Middleware to serve my static files
app.use(express.static(path.join(__dirname, 'public')));

//Middleware to parse data from forms
app.use(express.urlencoded({ extended: true}));

//Configuring Express Session (web session and cookies)
app.use(session({
    cookieName: "MySession",
    secret: strRandom,
    resave: false,
    saveUninitialized: false,
    cookie: { maxAge: 3000 * 60 }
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
        res.redirect('/dashboard');
    } else {
        //Invalid crendentials rerenders login page and displays error
        res.render('login', { error: "Invalid credentials. Please try again." });
    }
});

//Dashboard page protected by Session
app.get('/dashboard', (req, res) => {
    //check if the session cookie exists
    if(!req.session.user) {
        return res.redirect('/');
    }

    const allBooks = JSON.parse(fs.readFileSync(path.join(__dirname, 'books.json'), 'utf8'));
    const availableBooks = allBooks.filter(book => book.available === true);
    const borrowedBooks = allBooks.filter(book => book.available === false);


    res.render('dashboard', {
        userEmail: req.session.user.email,
        availableBooks: availableBooks,
        borrowedBooks: borrowedBooks
    });
});

app.post('/borrow', (req, res) => {
    let selectedBooks = req.body.book;

    if (!selectedBooks) return res.redirect('/dashboard');

    if(!Array.isArray(selectedBooks)) selectedBooks = [selectedBooks];

    const allBooks = JSON.parse(fs.readFileSync(path.join(__dirname, 'books.json'), 'utf8'));

    selectedBooks.forEach(title => {
        const bookIndex = allBooks.findIndex(b => b.title === title);

        if(bookIndex !== -1 && allBooks[bookIndex].available) {
            allBooks[bookIndex].available = false;

        }
    });

    fs.writeFileSync(path.join(__dirname, 'books.json'), JSON.stringify(allBooks, null, 2));

    res.redirect('/dashboard');
});

app.post('/return', (req, res) => {
    let returnedBooks = req.body.book;

    if(!returnedBooks) return res.redirect('/dashboard');
    if(!Array.isArray(returnedBooks)) { returnedBooks = [returnedBooks]; }

    const allBooks = JSON.parse(fs.readFileSync(path.join(__dirname, 'books.json'), 'utf8'));

    returnedBooks.forEach(title => {
        const bookIndex = allBooks.findIndex(b => b.title === title);
        if (bookIndex !== -1) {
            allBooks[bookIndex].available = true;
        }

    });

    fs.writeFileSync(path.join(__dirname, 'books.json'), JSON.stringify(allBooks, null, 2));

    res.redirect('/dashboard');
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