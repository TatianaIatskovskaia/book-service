import {Book, Publisher, Author} from '../models/index.js';

export const addBook = async (book, options = {}) => await Book.create(book, options);

export const findBookByISBN = async (isbn, options = {}) => await Book.findByPk(isbn, options);

export const findPublisherByID = async (id, options = {}) => await Publisher.findByPk(id, options);

export const addPublisher = async (publisher, options = {}) => await Publisher.create({
    publisher_name: publisher
}, options);

export const findAuthorByID = async (id, options = {}) => await Author.findByPk(id, options);

export const addAuthor = async (author, options = {}) => await Author.create({
    name: author.name,
    birth_date: new Date(author.birthDate)
}, options);

export const findBooks = async (options = {}) => await Book.findAll(options);

export const booksSummary = async (field, functionName, options = {}) => {
    return await Book.aggregate(field, functionName, options)
};