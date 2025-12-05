import "reflect-metadata";
import { DataSource } from "typeorm";
import { Reminder } from "../entities/reminder.entity";

export const AppDataSource = new DataSource({
  type: "sqlite",
  database: "database.sqlite",
  entities: [Reminder],
  synchronize: true,
  logging: true,
});
