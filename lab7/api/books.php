<?php
// Lab 7 -- api/books.php: the API of the books (one file, all the methods).
//   GET    api/books.php           200 all the books (?q=text to search)   GIVEN
//   GET    api/books.php?id=2      200 the book                      404     Task 2
//   POST   api/books.php           201 the new book                  400     Task 2
//   PUT    api/books.php?id=2      200 the book, all fields replaced 400/404 Task 2
//   PATCH  api/books.php?id=2      200 the book, some fields changed 400/404 Task 2
//   DELETE api/books.php?id=2      204 no body                       404     Task 2
//   any other request              405
header("Content-Type: application/json");

// ---------- Given (do not change) ----------

// Send a status and a JSON body, then stop.
function answer($status, $data = null)
{
  http_response_code($status);
  if ($data !== null) {
    echo json_encode($data);
  }
  exit;
}

// Write the books in the file.
function save($file, $books)
{
  file_put_contents($file, json_encode($books, JSON_PRETTY_PRINT));
}

// The error message for a wrong value, or "" when the value is correct.
function check($key, $value)
{
  if ($key === "title" && (!is_string($value) || strlen(trim($value)) < 2)) {
    return "The title is too short";
  }
  if ($key === "author" && (!is_string($value) || trim($value) === "")) {
    return "The author is required";
  }
  if ($key === "year" && (!is_int($value) || $value < 1450 || $value > (int) date("Y"))) {
    return "The year must be a number between 1450 and " . date("Y");
  }
  return "";
}

$file = __DIR__ . "/../data/books.json";
$books = json_decode(file_get_contents($file), true);
$method = $_SERVER["REQUEST_METHOD"];
$id = isset($_GET["id"]) ? (int) $_GET["id"] : null;   // null: no id in the URL
$body = json_decode(file_get_contents("php://input"), true);   // null when there is no JSON body

// The position of the book with this id in $books, or -1.
$index = -1;
foreach ($books as $i => $book) {
  if ($book["id"] === $id) {
    $index = $i;
  }
}

// GET without an id: the list, with an optional search
if ($method === "GET" && $id === null) {
  $q = strtolower(trim($_GET["q"] ?? ""));
  $found = [];
  foreach ($books as $book) {
    $text = strtolower($book["title"] . " " . $book["author"]);
    if (str_contains($text, $q)) {
      $found[] = $book;
    }
  }
  answer(200, $found);
}


if ($method === "GET") {
  if ($index === -1) {
    answer(404, ["error" => "Book not found"]);
  }

  foreach ($books as $i => $book) {
    if ($book["id"] === $id) {
      answer(200, $books[$i]);
    }
  }
}

if ($method === "POST") {
  if ($body === null) {
    answer(400, ["error" => "NO Book Specified"]);
  }

  foreach (["title", "author", "year"] as $key) {
    $error = check($key, $body[$key] ?? null);

    if ($error !== "") {
      answer(400, ["error" => $error]);
    }
  }

  $newid = empty($books) ? 1 : max(array_column($books, "id")) + 1;
  $new = ["id" => $newid, "title" => $body["title"], "author" => $body["author"], "year" => $body["year"]];
  array_unshift($books, $new);
  save($file, $books);
  answer(201, $new);
}

if ($method === "PUT") {

  if ($body === null) {
    answer(400, ["error" => "NO Book Specified"]);
  }

  if ($index === -1) {
    answer(404, ["error" => "Book not found"]);
  }

  foreach (["title", "author", "year"] as $key) {
    $error = check($key, $body[$key] ?? null);

    if ($error !== "") {
      answer(400, ["error" => $error]);
    }
  }

  foreach (["title", "author", "year"] as $key) {
    $books[$index][$key] = $body[$key];
  }

  save($file, $books);
  answer(200, $books[$index]);
}

if ($method === "PATCH") {



  if ($index === -1) {
    answer(404, ["error" => "Book not found"]);
  }

  foreach (["title", "author", "year"] as $key) {

    if (array_key_exists($key, $body ?? [])) {
      $error = check($key, $body[$key] ?? null);
      if ($error !== "" && array_key_exists($key, $body)) {
        answer(400, ["error" => $error]);
      }
      $books[$index][$key] = $body[$key];
    }
  }

  save($file, $books);
  answer(200, $books[$index]);
}

if($method=== "DELETE"){
  if ($index === -1) {
    answer(404, ["error" => "Book not found"]);
  }

  unset($books[$index]) ;
  $newBooks = array_values($books) ;
  save($file,$newBooks) ;
  answer(204) ;
}