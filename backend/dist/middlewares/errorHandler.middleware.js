"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.errorHandler = void 0;
const types_1 = require("../shared/types");
const errorHandler = (err, req, res, next) => {
    var _a, _b, _c;
    const status = (_b = (_a = err === null || err === void 0 ? void 0 : err.code) !== null && _a !== void 0 ? _a : err === null || err === void 0 ? void 0 : err.status) !== null && _b !== void 0 ? _b : types_1.HttpStatusCode.INTERNAL_SERVER_ERROR;
    const details = (_c = err === null || err === void 0 ? void 0 : err.details) !== null && _c !== void 0 ? _c : ((err === null || err === void 0 ? void 0 : err.message) ? [err.message] : ["Internal server error"]);
    res.status(status).json({
        success: false,
        status,
        data: null,
        error: {
            code: status,
            success: false,
            details,
        },
    });
};
exports.errorHandler = errorHandler;
