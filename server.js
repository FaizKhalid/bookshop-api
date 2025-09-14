const express = require("express");
const bodyParser = require("body-parser");
const cors = require("cors");
const { v4: uuidv4 } = require("uuid");

const app = express();
app.use(cors());
app.use(bodyParser.json());

// In-memory data (sample)
const books = [
  {
    isbn: "9780143127550",
    title: "Sapiens",
    author: "Yuval Noah Harari",
    reviews: {
      // username: { rating, text }
    },
  },
  {
    isbn: "9780596517748",
    title: "Learning JavaScript Design Patterns",
    author: "Addy Osmani",
    reviews: {},
  },
  {
    isbn: "9780131103627",
    title: "The C Programming Language",
    author: "Brian W. Kernighan",
    reviews: {},
  },
];

// Simple user store: {username: { password, token }}
const users = {};

// Utility to find book by ISBN
function findBookByISBN(isbn) {
  return books.find((b) => b.isbn === isbn);
}

/* -----------------------
   Public endpoints (General users)
   ----------------------- */

// Task 1: Get the book list available in the shop.
app.get("/books", (req, res) => {
  // return summary list
  res.json(
    books.map((b) => ({ isbn: b.isbn, title: b.title, author: b.author }))
  );
});

// Task 2: Get the books based on ISBN.
app.get("/books/isbn/:isbn", (req, res) => {
  const book = findBookByISBN(req.params.isbn);
  if (!book) return res.status(404).json({ error: "Book not found" });
  res.json(book);
});

// Task 3: Get all books by Author.
app.get("/books/author/:author", (req, res) => {
  const author = req.params.author.toLowerCase();
  const found = books.filter((b) => b.author.toLowerCase().includes(author));
  res.json(found);
});

// Task 4: Get all books based on Title.
app.get("/books/title/:title", (req, res) => {
  const title = req.params.title.toLowerCase();
  const found = books.filter((b) => b.title.toLowerCase().includes(title));
  res.json(found);
});

// Task 5: Get book Review.
app.get("/books/:isbn/reviews", (req, res) => {
  const b = findBookByISBN(req.params.isbn);
  if (!b) return res.status(404).json({ error: "Book not found" });
  res.json(b.reviews || {});
});

/* -----------------------
   Registration / Login (Task 6,7)
   ----------------------- */

// Task 6: Register New user – 3 Points
app.post("/register", (req, res) => {
  const { username, password } = req.body;
  if (!username || !password)
    return res.status(400).json({ error: "username and password required" });
  if (users[username])
    return res.status(400).json({ error: "User already exists" });
  users[username] = { password, token: null };
  res.json({ message: "User registered" });
});

// Task 7: Login as a Registered user - 3 Points
app.post("/login", (req, res) => {
  const { username, password } = req.body;
  const u = users[username];
  if (!u || u.password !== password)
    return res.status(401).json({ error: "Invalid creds" });
  const token = uuidv4();
  u.token = token;
  res.json({ message: "Logged in", token });
});

/* -----------------------
   Registered-user actions (Tasks 8,9)
   ----------------------- */

// middleware to check token in header "x-auth-token"
function authMiddleware(req, res, next) {
  const token = req.header("x-auth-token");
  if (!token) return res.status(401).json({ error: "Missing auth token" });
  const username = Object.keys(users).find((u) => users[u].token === token);
  if (!username) return res.status(401).json({ error: "Invalid token" });
  req.user = username;
  next();
}

// Task 8: Add/Modify a book review. - 2 Points
app.post("/books/:isbn/reviews", authMiddleware, (req, res) => {
  const isbn = req.params.isbn;
  const { rating, text } = req.body;
  const book = findBookByISBN(isbn);
  if (!book) return res.status(404).json({ error: "Book not found" });
  book.reviews[req.user] = {
    rating,
    text,
    by: req.user,
    at: new Date().toISOString(),
  };
  res.json({ message: "Review added/updated", review: book.reviews[req.user] });
});

// Task 9: Delete book review added by that particular user - 2 Points
app.delete("/books/:isbn/reviews", authMiddleware, (req, res) => {
  const isbn = req.params.isbn;
  const book = findBookByISBN(isbn);
  if (!book) return res.status(404).json({ error: "Book not found" });
  if (!book.reviews[req.user])
    return res.status(404).json({ error: "No review by this user" });
  delete book.reviews[req.user];
  res.json({ message: "Review deleted" });
});

/* -----------------------
   Start server
   ----------------------- */
const PORT = process.env.PORT || 3000;
app.listen(PORT, () =>
  console.log(`Bookshop API server running on port ${PORT}`)
);
