// Lab 7 -- js/api.js: all the fetch calls of the page.
const API_URL = "api/books.php";
async function request(url, options) {
const res = await fetch(url, options);
const type = res.headers.get("Content-Type") ?? "";
const data = type.includes("json") 
? await res.json() : null;
if (!res.ok) {
throw new Error(data?.error ?? `HTTP ${res.status}`);
}
return data;
}
function getBooks(x,op) { return request(x,op); }

