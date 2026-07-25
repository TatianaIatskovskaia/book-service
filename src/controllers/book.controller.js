import * as bookService from '../services/book.service.js';

export const addBook = async (req, res, next) => {
    try {
        const book = await bookService.addBook(req.body);
        return res.json(book);
    } catch (error) {
        return next(error);
    }
};

export const findBookByISBN = async (req, res, next) => {
    try {
        const book = await bookService.findBookByISBN(req.params.isbn);
        return res.json(book);
    } catch (error) {
        return next(error);
    }
};

export const removeBook = async (req, res, next) => {
    try {
        const book = await bookService.removeBook(req.params.isbn);
        return res.json(book);
    } catch (error) {
        return next(error);
    }
};

export const updateBook = async (req, res, next) => {
    try {
        const book = await bookService.updateBook(req.params.isbn, req.params.title);
        return res.json(book);
    } catch (error) {
        return next(error);
    }
};

export const findBooksByAuthor = async (req, res, next) => {
    try {
        const books = await bookService.findBooksByAuthor(req.params.author);
        return res.json(books);
    } catch (error) {
        return next(error);
    }
};

export const findBookByPublisher = async (req, res, next) => {
    try {
        const book = await bookService.findBookByPublisher(req.params.publisher);
        return res.json(book);
    } catch (error) {
        return next(error);
    }
};

export const findBookAuthors = async (req, res, next) => {
    try {
        const authors = await bookService.findBookAuthors(req.params.isbn);
        return res.json(authors);
    } catch (error) {
        return next(error);
    }
};

export const findPublishersByAuthor = async (req, res, next) => {
    try {
        const publishers = await bookService.findPublishersByAuthor(req.params.author);
        return res.json(publishers);
    } catch (error) {
        return next(error);
    }
};

export const removeAuthor = async (req, res, next) => {
    try {
        const author = await bookService.removeAuthor(req.params.author);
        return res.json(author);
    } catch (error) {
        return next(error);
    }
};

