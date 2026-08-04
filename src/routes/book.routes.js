import { Router } from 'express';
import {
    addBook, findBookAuthors,
    findBookByISBN,
    findBookByPublisher,
    findBooksByAuthor, findPublishersByAuthor, removeAuthor,
    removeBook,
    updateBook
} from "../controllers/book.controller.js";
import validate from "../middlewares/validation.middleware.js";

const router = Router();

router.post('/book', validate('addBook'), addBook);
router.get('/book/:isbn', findBookByISBN);
router.delete('/book/:isbn', removeBook);
router.patch('/book/:isbn/title/:title', updateBook);
router.get('/books/author/:author', findBooksByAuthor);
router.get('/books/publisher/:publisher', findBookByPublisher);
router.get('/authors/book/:isbn', findBookAuthors);
router.get('/publishers/author/:author', findPublishersByAuthor);
router.delete('/author/:author', removeAuthor);

export default router;