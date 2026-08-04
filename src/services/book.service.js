import * as bookRepository from '../repository/book.repository.js';
import {Author} from "../models/index.js";
import {sequelize} from "../../config/database.js";
import {QueryTypes} from "sequelize";

export const addBook = async (book) => {
    const t = await sequelize.transaction();

    try {
        const {isbn, title} = book;
        if (await bookRepository.findBookByISBN(isbn, {transaction: t})) {
            throw new Error('Book already exists');
        }
        //create or find publisher
        let publisher = await bookRepository.findPublisherByID(book.publisher, {transaction: t})
        if (!publisher) {
            await bookRepository.addPublisher(book.publisher, {transaction: t});
        }
        //create or find authors
        const authors = [];
        for (const a of book.authors) {
            let author = await bookRepository.findAuthorByID(a.name, {transaction: t});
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
                include: ['name', [sequelize.col('birth_date'), 'birthDate']]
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
                    include: ['name', [sequelize.col('birth_date'), 'birthDate']]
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
                    include: ['name', [sequelize.col('birth_date'), 'birthDate']]
                }
            },
            transaction
        });
        if (!book) {
            throw new Error(`Book with ${isbn} not found`);
        }
        book.title = title;
        await book.update({transaction});
        await transaction.commit();
        return book;
    } catch (e) {
        await transaction.rollback();
        console.log('Error updating book:', e);
        throw e;
    }
};

export const findBooksByAuthor = async (author) => {
    const a = await bookRepository.findAuthorByID(author);
    if (!a) {
        throw new Error(`Author with name ${author} not found`);
    }
    return await a.getBooks({
        attributes: {
            exclude: ['createdAt', 'updatedAt']
        },
        joinTableAttributes: [],
        include: [
            {
                model: Author,
                as: 'authors',
                through: {
                    attributes: []
                },
                attributes: {
                    exclude: ['createdAt', 'updatedAt', 'birth_date'],
                    include: ['name', [sequelize.col('birth_date'), 'birthDate']]
                }
            }
        ]
    });
};

export const findBookByPublisher = async (publisher) => {
    if (!await bookRepository.findPublisherByID(publisher)) {
        throw new Error(`Publisher with name ${publisher} not found`);
    }
    return await bookRepository.findBooks({
        where: {publisher},
        attributes: {
            exclude: ['createdAt', 'updatedAt']
        },
        include: [
            {
                model: Author,
                as: 'authors',
                through: {
                    attributes: []
                },
                attributes: {
                    exclude: ['createdAt', 'updatedAt', 'birth_date'],
                    include: ['name', [sequelize.col('birth_date'), 'birthDate']]
                }
            }
        ]
    })
};

export const findBookAuthors = async (isbn) => {
    const book = await bookRepository.findBookByISBN(isbn);
    if (!book) {
        throw new Error(`Book with ${isbn} not found`);
    }
    return await book.getAuthors({
        attributes: {
            exclude: ['createdAt', 'updatedAt', 'birth_date'],
            include: ['name', [sequelize.col('birth_date'), 'birthDate']]
        },
        joinTableAttributes: [],
    });
}
export const findPublishersByAuthor = async (author) => {
    const a = await bookRepository.findAuthorByID(author);
    if (!a) {
        throw new Error(`Author with name ${author} not found`);
    }
    const publishers = await sequelize.query(`
        SELECT DISTINCT b.publisher 
           FROM  books b 
               JOIN books_authors ba  ON b.isbn = ba.isbn 
           WHERE ba.author_name = :name;
    `, {
        type: QueryTypes.SELECT,
        replacements: {name: author},
    })
    return publishers.map(p => p.publisher);
};

export const removeAuthor = async (author) => {
    const transaction = await sequelize.transaction();
    try {
        const a = await bookRepository.findAuthorByID(author, {
            transaction,
            attributes: {
                exclude: ['createdAt', 'updatedAt', 'birth_date'],
                include: ['name', [sequelize.col('birth_date'), 'birthDate']]
            }
        });
        if (!a) {
            throw new Error(`Author with name ${author} not found`);
        }
        const books = await a.getBooks({transaction});
        await Promise.all(books.map(book => book.destroy({transaction})));
        await a.destroy({transaction});
        await transaction.commit();
        return a;
    } catch (e) {
        await transaction.rollback();
        console.log('Error removing author:', e);
        throw e;
    }
};