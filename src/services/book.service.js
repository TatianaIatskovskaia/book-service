import * as bookRepository from '../repository/book.repository.js';
import {Author} from "../models/index.js";
import {sequelize} from "../../config/database.js";

export const addBook = async (book) => {
    const t = await sequelize.transaction();

    try {
        const {isbn, title} = book;
        if (await bookRepository.findBookByISBN(isbn, {transaction: t})) {
            throw new Error('Book already exists');
        }
        //create or find publisher
        let publisher = await bookRepository.findPublisherByISBN(book.publisher, {transaction: t})
        if (!publisher) {
            await bookRepository.addPublisher(book.publisher, {transaction: t});
        }
        //create or find authors
        const authors = [];
        for (const a of book.authors) {
            let author = await bookRepository.findAuthorByISBN(a.name, {transaction: t});
            if (!author) {
                author = await bookRepository.addAuthor(a, {transaction: t});
            }
            authors.push(author);
        }
        //create a new book
        book = await bookRepository.addBook({
            isbn,
            title,
            publisher: book.publisher
        }, {transaction: t});
        await book.setAuthors(authors, {transaction: t});
        await t.commit();
    } catch (e) {
        await t.rollback();
        console.log('Error adding book:', e);
        throw e;
    }
};

export const findBookByISBN = async (isbn) => {
    const book = await bookRepository.findBookByISBN(isbn, {
        attributes: {
            exclude: ['createdAt', 'updatedAt']
        },
        include: {
            model: Author,
            as: 'authors',
            through: {
                attributes: []
            },
            attributes: {
                exclude: ['createdAt', 'updatedAt', 'birth_date'],
                include: ['name', [sequelize.col('birth_date'), 'birhtDate']]
            }
        }
    });
    if (!book) {
        throw new Error(`Book with ${isbn} not found`);
    }
    return book;
};

export const removeBook = async (isbn) => {
    const transaction = await sequelize.transaction();
    try {
        const book = await bookRepository.findBookByISBN(isbn, {
            attributes: {
                exclude: ['createdAt', 'updatedAt']
            },
            include: {
                model: Author,
                as: 'authors',
                through: {
                    attributes: []
                },
                attributes: {
                    exclude: ['createdAt', 'updatedAt', 'birth_date'],
                    include: ['name', [sequelize.col('birth_date'), 'birhtDate']]
                }
            },
            transaction
        });
        if (!book) {
            throw new Error(`Book with ${isbn} not found`);
        }
        await book.destroy({transaction});
        await transaction.commit();
        return book;
    } catch (e) {
        await transaction.rollback();
        console.log('Error removing book:', e);
        throw e;
    }
};

export const updateBook = async (isbn, title) => {
    // TODO
};

export const findBooksByAuthor = async (author) => {
    // TODO
};

export const findBookByPublisher = async (publisher) => {
    // TODO
};

export const findBookAuthors = async (isbn) => {
    // TODO
};

export const findPublishersByAuthor = async (author) => {
    // TODO
};

export const removeAuthor = async (author) => {
    // TODO
};