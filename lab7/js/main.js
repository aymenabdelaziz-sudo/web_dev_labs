// Lab 7 -- js/main.js: the DOM and the events (no fetch here).

const bookList = document.querySelector("#book-list");
const count = document.querySelector("#count");
const statusEL = document.querySelector("#status");
const search = document.querySelector("#search") ;
const addButton = document.querySelector("#addBook") ;
const bForm = document.querySelector("#book-form") ;
const fError = document.querySelector("#form-error") ;
function render(books) {
    
    statusEL.textContent = "Loading the books..." ;
    bookList.replaceChildren() ;
    if(books.length === 0){
        statusEL.textContent = "No Book Found" ;
    }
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


async function loadbook(APIU,op){
    
    try{
    const books=  await getBooks(APIU,op) ;
    render(books) ;
    }

    catch(error){
        const now = new Date() ;
        if(error.message==="The title is too short"||error.message==="The author is required"||error.message===`The year must be a number between 1450 and ${now.getFullYear()}`){
            fError.textContent = `${error.message}` ;
            return ;
        }
         statusEL.textContent = `Cannot load the books: ${error.message}`;

        statusEL.classList.add("error");
    }
}

loadbook("api/books.php") ;

search.addEventListener("input",()=>{
    statusEL.classList.remove("error");
    let name = search.value ;
    path = `api/books.php?q=${encodeURIComponent(name)}` ;
    loadbook(path) ;


})

addButton.addEventListener("click",async (e)=>{
    try{ 
    fError.textContent = "" ;
    e.preventDefault() ;
    addButton.disabled = true ;
    let title = String(bForm.elements[`title`].value) ;
    let author = String(bForm.elements[`author`].value) ;
    let year = Number(bForm.elements[`year`].value) ;
    let method ={
    method : "POST" ,
    headers : {"Content-Type" : "application/json"},
    body : JSON.stringify({title:title,author:author,year:year})
    } ;
    await request(`api/books.php`,method) ;
    await loadbook(`api/books.php`) ;
    bForm.reset() ;

}
   finally{ 
    addButton.disabled = false ;

   }
   

})