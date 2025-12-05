"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.validate = void 0;
const zod_1 = require("zod");
const types_1 = require("../shared/types");
const validate = (schema) => {
    return (req, res, next) => {
        try {
            schema.parse({
                body: req.body,
                query: req.query,
                params: req.params,
            });
            return next();
        }
        catch (error) {
            if (error instanceof zod_1.ZodError) {
                return res.status(types_1.HttpStatusCode.BAD_REQUEST).json({
                    code: types_1.HttpStatusCode.BAD_REQUEST,
                    success: false,
                    details: error.errors,
                });
            }
            return res.status(500).json({ message: "Internal server error" });
        }
    };
};
exports.validate = validate;
