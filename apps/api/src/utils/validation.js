const Joi = require('joi');

const workflowSchema = Joi.object({
    name: Joi.string().max(255).pattern(/^[a-zA-Z0-9_\- ]+$/).required(),
    runtime: Joi.string().valid('python', 'node').required(),
    entrypoint: Joi.string().max(255).required(),
    config: Joi.object().max(10).required() // Limit depth/complexity
});

const validateWorkflow = (data) => {
    return workflowSchema.validate(data, { stripUnknown: true });
};

module.exports = { validateWorkflow };
