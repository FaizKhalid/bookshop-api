const axios = require("axios");

const BASE = "http://localhost:3000";

async function getAllBooksAsync(callback) {
  try {
    const resp = await axios.get(`${BASE}/books`);
    callback(null, resp.data);
  } catch (err) {
    callback(err);
  }
}

function searchByISBN(isbn) {
  return axios
    .get(`${BASE}/books/isbn/${isbn}`)
    .then((res) => res.data)
    .catch((err) =>
      Promise.reject(err.response ? err.response.data : err.message)
    );
}

async function searchByAuthor(author) {
  const res = await axios.get(
    `${BASE}/books/author/${encodeURIComponent(author)}`
  );
  return res.data;
}

async function searchByTitle(title) {
  const res = await axios.get(
    `${BASE}/books/title/${encodeURIComponent(title)}`
  );
  return res.data;
}

async function demo() {
  console.log("\n--- Task 10: getAllBooksAsync ---");
  await new Promise((resolve) => {
    getAllBooksAsync((err, data) => {
      if (err) console.error("Error:", err.message || err);
      else console.log("Books:", data);
      resolve();
    });
  });

  console.log("\n--- Task 11: searchByISBN ---");
  searchByISBN("9780143127550")
    .then((book) => console.log("Found book by ISBN:", book))
    .catch((err) => console.error("ISBN Error:", err));

  console.log("\n--- Task 12: searchByAuthor ---");
  try {
    const byAuthor = await searchByAuthor("Harari");
    console.log("Found by author:", byAuthor);
  } catch (err) {
    console.error("Author Error:", err);
  }

  console.log("\n--- Task 13: searchByTitle ---");
  try {
    const byTitle = await searchByTitle("Sapiens");
    console.log("Found by title:", byTitle);
  } catch (err) {
    console.error("Title Error:", err);
  }
}

if (require.main === module) {
  demo();
}

module.exports = {
  getAllBooksAsync,
  searchByISBN,
  searchByAuthor,
  searchByTitle,
};
