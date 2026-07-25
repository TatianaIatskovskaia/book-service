import Joi from 'joi';

const authorSchema = Joi.object({
    name: Joi.string().required(),
    birthDate: Joi.date().iso().required()
});

const schemas = {
    addBook: Joi.object({
        title: Joi.string().required(),
        isbn: Joi.string().required(),
        authors: Joi.array().items(authorSchema).required(),
        publisher: Joi.string().required()
    })
}

const validate = (schemaName, target = 'body') => (req, res, next) => {
    const schema = schemas[schemaName];
    if (!schema) {
        return next(new Error('Invalid schema name'));
    }
    const {error} = schema.validate(req[target]);
    if (error) {
        return res.status(400).json({
            message: error.details[0].message,
            code: 400,
            status: 'Bad Request',
            "timestamp": new Date().toISOString(),
            path: req.path
        });
    }
    return next();
}

export default validate;