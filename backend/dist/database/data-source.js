"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.AppDataSource = void 0;
require("reflect-metadata");
const typeorm_1 = require("typeorm");
const reminder_entity_1 = require("../entities/reminder.entity");
exports.AppDataSource = new typeorm_1.DataSource({
    type: "sqlite",
    database: "database.sqlite",
    entities: [reminder_entity_1.Reminder],
    synchronize: true,
    logging: true,
});
