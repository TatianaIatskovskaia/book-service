import {Book, Publisher, Author} from '../models/index.js';

export const addBook = async (book, options = {}) => await Book.create(book, options);

export const findBookByISBN = async (isbn, options = {}) => await Book.findByPk(isbn, options);

// export const removeBook = async isbn => await Book.destroy({where: {isbn}});

export const findPublisherByISBN = async (isbn, options = {}) => await Publisher.findByPk(isbn, options);

export const addPublisher = async (publisher, options = {}) => await Publisher.create({
    publisher_name: publisher
}, options);

export const findAuthorByISBN = async (isbn, options = {}) => await Author.findByPk(isbn, options);

export const addAuthor = async (author, options = {}) => await Author.create({
    name: author.name,
    birth_date: new Date(author.birthDate)
}, options);