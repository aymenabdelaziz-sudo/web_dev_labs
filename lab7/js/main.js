// Lab 7 -- js/main.js: the DOM and the events (no fetch here).

const bookList = document.querySelector("#book-list");
const count = document.querySelector("#count");
const statusEL = document.querySelector("#status");

function render(books) {
   

    // Create one <li> for each book
    for (const book of books) {
        const li = document.createElement("li");

        li.textContent =
            `${book.title} - ${book.author} (${book.year})`;

        bookList.appendChild(li);
    }

    // Display the number of books
    count.textContent = books.length;
}


async function loadbook(){
    
    try{
    const books=  await getBooks() ;
    render(books) ;
    }

    catch(error){
         statusEL.textContent = `Cannot load the books: ${error.message}`;

        statusEL.classList.add("error");
    }
}

loadbook() ;