
const library = {
  myBooks: [],
  init: function () {
    this.attachDialogsToDOM();
    this.cacheDOM();
    this.bindEvents();
  },
  dialogs: { ...getFormDialog(), ...getInfoDialog() },
  cacheDOM: function () {
    this.addBookBtn = document.querySelector("#add-book-btn");
    this.booksTable = document.querySelector(".books>tbody");

    this.bookForm = this.dialogs.formDialog.querySelector("form");
    this.cancelBtn = this.bookForm.querySelector("#cancel-btn");

    // Book Form Controls
    this.titleInput = this.bookForm.querySelector("#title");
    this.authorInput = this.bookForm.querySelector("#author");
    this.pagesInput = this.bookForm.querySelector("#pages");
    this.completedCheckbox = this.bookForm.querySelector("#completed");
  },
  attachDialogsToDOM: function () {
    document.body.appendChild(this.dialogs.formDialog);
    document.body.appendChild(this.dialogs.infoDialog);
  },
  addBook: function (book) {
    this.myBooks.push(book);
  },
  displayBook: function (book) {

    const checkedCheckbox = '<input type="checkbox" checked ></input>';
    const uncheckedCheckbox = '<input type="checkbox" ></input>';

    const row = document.createElement("tr");

    row.innerHTML += `
      <td>${book.title}</td>
      <td>${book.author}</td>
      <td>${book.pages}</td>
      <td>${book.completed ? checkedCheckbox : uncheckedCheckbox}</td>
      <td><button>Delete</button></td>
      <td><button>Edit</button></td>
    `;

    // This will be used to delete and edit book
    // IMPORTANT: In DOM bookId will become book-id
    row.dataset.bookId = book.id;

    this.booksTable.appendChild(row);
  },
  bindEvents: function () {
    this.addBookBtn.addEventListener("click", this.renderAddBookDialog.bind(this));
    this.cancelBtn.addEventListener("click", this.closeFormDialog.bind(this));
    this.bookForm.addEventListener("submit", this.handleFormSubmit.bind(this));
    this.booksTable.addEventListener("click", this.handleTableClicks.bind(this));
  },
  renderAddBookDialog: function () {
    this.dialogs.setDialogType("add-book");
    this.dialogs.formDialog.showModal();
  },
  closeFormDialog: function () {
    this.dialogs.formDialog.close();
  },
  handleFormSubmit: function (e) {

    e.preventDefault();

    const isValid = this.bookForm.reportValidity();
    if (!isValid) return;

    // Get input values
    const title = this.titleInput.value;
    const author = this.authorInput.value;
    const pages = this.pagesInput.value;
    const completed = this.completedCheckbox.checked;

    const dialogType = this.dialogs.getDialogType();

    switch (dialogType) {
      case 'add-book': {

        const newBook = new Book(title, author, pages, completed);

        this.addBook(newBook);
        this.displayBook(newBook);
        this.bookForm.reset();
        this.closeFormDialog();

        break;
      }
      case 'edit-book': {
        // bookId has been added by the renderEditBookDialog
        const bookId = this.dialogs.formDialog.dataset.bookId;
        const book = this.myBooks.find(book => book.id === bookId);

        book.title = title;
        book.author = author;
        book.pages = pages;
        book.completed = completed;

        this.updateBookDisplay(book);

        this.closeFormDialog();
        this.bookForm.reset();
        break;
      }
    }
  },
  handleTableClicks: function (e) {

    // following events will be handled if clicked on table
    // 1. If edit button is clicked then fire editBook handler
    // 2. If delete button is clicked then fire deleteBook handler
    // 3. If book's completed checkbox is clicked then handle toggleCompletedStatus handler
    // 4. Else open infoDialog with the info of book on that row

    const target = e.target;
    const tr = target.closest("tr");
    // bookId is added to tr in displayBook function
    const bookId = tr.dataset.bookId;

    // Button click handlers
    if (target instanceof HTMLButtonElement) {

      // 1. editBook handler
      if (target.textContent.toLowerCase() === "edit") {
        this.renderEditBookDialog(bookId);
      }
      // 2. deleteBook handler
      else if (target.textContent.toLowerCase() === "delete") {
        this.deleteBook(bookId);
        this.deleteBookDisplay(tr);
      }

    }
    // 3. Toggle completed status handler
    else if (target instanceof HTMLInputElement
      && target.type === "checkbox"
    ) {
      const book = this.myBooks.find(book => book.id === bookId);
      book.completed = !book.completed;
    }

    else {
      this.renderInfoDialog(bookId);
    }

  },
  renderEditBookDialog: function (bookId) {
    const book = this.myBooks.find(book => book.id === bookId);

    // Prepare form dialog for editing  book
    this.dialogs.setDialogType('edit-book');
    // This will be used by form submission handler
    this.dialogs.formDialog.dataset.bookId = bookId;

    // Set the values of input elements to book's current values
    this.titleInput.value = book.title;
    this.authorInput.value = book.author;
    this.pagesInput.value = book.pages;
    this.completedCheckbox.checked = book.completed;

    this.dialogs.formDialog.showModal();
  },
  deleteBook: function (bookId) {
    // Remove book from myBooks
    const bookIndex = this.myBooks.findIndex(book => book.id === bookId);
    this.myBooks.splice(bookIndex, 1);
  },
  deleteBookDisplay: function (tr) {
    tr.remove();
  },
  updateBookDisplay: function (updatedBook) {
    const tr = this.booksTable.querySelector(`tr[data-book-id="${updatedBook.id}"]`);
    const [ titleTd, authorTd, pagesTd, completedTd ] = tr.cells;

    titleTd.textContent = updatedBook.title;
    authorTd.textContent = updatedBook.author;
    pagesTd.textContent = updatedBook.pages;
    // Other tds display can be manipulated by textContent
    // but input type="checkbox" doesn't has textContent property
    completedTd.firstElementChild.checked = updatedBook.completed;

  },
  renderInfoDialog: function (bookId) {
    const book = this.myBooks.find(book => book.id === bookId);
    this.dialogs.setBook(book);
    this.dialogs.infoDialog.showModal();
  }
}

function getFormDialog() {

  // Form Dialog can be the of two types
  // 1. add-book
  // 2. edit-book

  const formDialog = document.createElement('dialog')

  formDialog.innerHTML = `
    <form id="book-form" method="dialog">    
      
      <!-- This will be updated based on dialogType --->
      <h2 id="form-title"></h2>

      <div class="input-container">
        <label for="title">Title:</label>
        <input type="text" name="title" id="title" required autofocus>
      </div>

      <div class="input-container">
        <label for="author">Author:</label>
        <input type="text" required name="author" id="author">
      </div>

      <div class="input-container">
        <label for="pages">Pages:</label>
        <input type="number" name="pages" required id="pages" pattern="[0-9]+">
      </div>

      <div class="checkbox-container">
        <label for="completed">Completed</label>
        <input type="checkbox" name="completed" id="completed">
      </div>

      <div class="form-btns">
        <button id="cancel-btn">Cancel</button>
        <!-- This will ba updated based on dialogType -->
        <button type="submit" id="submit-btn"></button>
      </div>
    </form>
  `;

  const formTitle = formDialog.querySelector("#form-title");
  const submitBtnTitle = formDialog.querySelector("#submit-btn");

  let dialogType;

  const setDialogType = type => {
    dialogType = type;

    switch (dialogType) {
      case 'add-book':
        formTitle.textContent = 'Add New Book';
        submitBtnTitle.textContent = 'Add Book';
        break;

      case 'edit-book':
        formTitle.textContent = 'Edit Book Info';
        submitBtnTitle.textContent = 'Edit Book';
        break;
    }

  }
  const getDialogType = () => dialogType;

  return {
    formDialog,
    setDialogType,
    getDialogType
  }
}

function getInfoDialog() {
  const infoDialog = document.createElement('dialog')

  infoDialog.innerHTML = `
    <h2>Book Info</h2>
      
    <h3>Title</h3>
    <p id="info-title"></p>

    <h3>Author</h3>
    <p id="info-author"></p>

    <h3>Pages</h3>
    <p id="info-pages"></p>

    <h3>Completed</h3>
    <p id="info-completed"></p>
  `;

  const infoTitle = infoDialog.querySelector("#info-title");
  const infoAuthor = infoDialog.querySelector("#info-author");
  const infoPages = infoDialog.querySelector("#info-pages");
  const infoCompleted = infoDialog.querySelector("#info-completed");

  const setBook = book => { 
    const [id, title, author, pages, completed] = Object.values(book);

    infoTitle.textContent = title;
    infoAuthor.textContent = author;
    infoPages.textContent = pages;
    infoCompleted.textContent = completed;
  }

  return {
    infoDialog,
    setBook
  }
}

// Book constructor
function Book(title, author, pages, completed) {
  // Do nothing if function is invoked without new keyword
  if (!new.target) throw new Error("You must use the 'new' operator to call the constructor");

  this.id = crypto.randomUUID();
  this.title = title;
  this.author = author;
  this.pages = pages;
  this.completed = completed;
}

const book1 = new Book("1984", "George Orwell", 328, true);
const book2 = new Book("The Alchemist", "Paulo Coelho", 208, false);
const book3 = new Book("Sapiens: A Brief History of Humankind", "Yuval Noah Harari", 443, true);
const book4 = new Book("The Pragmatic Programmer", "Andrew Hunt & David Thomas", 352, false);
const book5 = new Book("Atomic Habits", "James Clear", 320, true);

library.init()

library.addBook(book1)
library.addBook(book2)
library.addBook(book3)
library.addBook(book4)
library.addBook(book5)

library.displayBook(book1)
library.displayBook(book2)
library.displayBook(book3)
library.displayBook(book4)
library.displayBook(book5)