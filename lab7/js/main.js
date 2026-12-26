// Lab 7 -- js/main.js: the DOM and the events (no fetch here).

const bookList = document.querySelector("#book-list");
const count = document.querySelector("#count");
const statusEL = document.querySelector("#status");
const search = document.querySelector("#search");
const addButton = document.querySelector("#addBook");
const bForm = document.querySelector("#book-form");
const fError = document.querySelector("#form-error");
const titleinput = document.querySelector("#title");
let editId = null;

function render(books) {

    statusEL.textContent = "Loading the books...";
    bookList.replaceChildren();
    if (books.length === 0) {
        statusEL.textContent = "No Book Found";
    }
    // Create one <li> for each book
    for (const book of books) {
        const li = document.createElement("li");
        const editButton = document.createElement("button");
        const deleteButton = document.createElement("button");
        const buttons = document.createElement("div");

        deleteButton.textContent = "DELETE";
        editButton.textContent = "EDIT";
        editButton.classList.add("secondary");
        deleteButton.classList.add("secondary");
        editButton.dataset.id = book.id;
        deleteButton.dataset.id = book.id;
        li.textContent =
            `${book.title} - ${book.author} (${book.year})`;





        editButton.style.marginRight = "10px";
        buttons.appendChild(editButton);
        buttons.appendChild(deleteButton);
        li.appendChild(buttons);
        bookList.appendChild(li);

        editButton.addEventListener("click", (e) => {

            editButton.disabled = true;
            titleinput.focus();
            editId = book.id;


        }



        )



        deleteButton.addEventListener("click", async (e) => {
            try {

                deleteButton.disabled = true;
                let method = {
                    method: "DELETE",
                    headers: { "Content-Type": "application/json" },


                }
                let identifier = deleteButton.dataset.id;
                await request(`api/books.php?id=${encodeURIComponent(identifier)}`, method);
                await loadbook(`api/books.php`);


            }

            catch (error) {
                statusEL.textContent = `Cannot load the books: ${error.message}`;

                statusEL.classList.add("error");
            }

            finally {
                deleteButton.disabled = false;
            }
        })

    }

    // Display the number of books
    count.textContent = books.length;
}


async function loadbook(APIU, op) {

    try {
        const books = await getBooks(APIU, op);
        render(books);
    }

    catch (error) {

        statusEL.textContent = `Cannot load the books: ${error.message}`;

        statusEL.classList.add("error");
    }
}

loadbook("api/books.php");

search.addEventListener("input", () => {
    statusEL.classList.remove("error");
    let name = search.value;
    const path = `api/books.php?q=${encodeURIComponent(name)}`;
    loadbook(path);


})

bForm.addEventListener("submit", async (e) => {
    try {
        if (editId === null) {

            fError.textContent = "";
            e.preventDefault();
            addButton.disabled = true;
            let title = String(bForm.elements[`title`].value);
            let author = String(bForm.elements[`author`].value);
            let year = Number(bForm.elements[`year`].value);
            const method = {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ title: title, author: author, year: year })
            };
            await request(`api/books.php`, method);
            await loadbook(`api/books.php`);
            bForm.reset();
        } else {

            fError.textContent = "";
            e.preventDefault();
            addButton.disabled = true;
            let title = String(bForm.elements[`title`].value);
            let author = String(bForm.elements[`author`].value);
            let year = bForm.elements[`year`].value;
            let method;
            const identifier = editId;



            if (title.trim().length !== 0) {
                if (author.trim().length !== 0) {
                    if (year.trim().length !== 0) {
                        method = {
                            method: "PUT",
                            headers: { "Content-Type": "application/json" },
                            body: JSON.stringify({ title: title, author: author, year: Number(year) })
                        };
                    } else {
                        method = {
                            method: "PATCH",
                            headers: { "Content-Type": "application/json" },
                            body: JSON.stringify({ title: title, author: author })
                        };
                    }
                } else {
                    if (year.trim().length !== 0) {
                         method = {
                            method: "PATCH",
                            headers: { "Content-Type": "application/json" },
                            body: JSON.stringify({ title: title, year: Number(year) })
                        };
                    } else {
                          method = {
                            method: "PATCH",
                            headers: { "Content-Type": "application/json" },
                            body: JSON.stringify({ title: title })
                        };
                    }
                }
            } else {
                if (author.trim().length !== 0) {
                    if (year.trim().length !== 0) {
                         method = {
                            method: "PATCH",
                            headers: { "Content-Type": "application/json" },
                            body: JSON.stringify({  author: author, year: Number(year) })
                        };
                    } else {
                          method = {
                            method: "PATCH",
                            headers: { "Content-Type": "application/json" },
                            body: JSON.stringify({  author: author})
                        };
                    }
                } else {
                    if (year.trim().length !== 0) {
                         method = {
                            method: "PATCH",
                            headers: { "Content-Type": "application/json" },
                            body: JSON.stringify({year: Number(year) })
                        };
                    } else {
                        throw new Error("At least one field must be filled") ;
                    }
                }
            }



            await request(`api/books.php?id=${encodeURIComponent(identifier)}`, method);
            await loadbook(`api/books.php`);
            bForm.reset();


            editId = null;
        }


    }

    catch (error) {
        fError.textContent = `${error.message}`;
    }
    finally {

        addButton.disabled = false;




    }

})

