// Middleware validate request (body, query, params) dựa trên schema Zod
import { AnyZodObject, ZodError } from "zod";
import { Request, Response, NextFunction } from "express";
import { HttpStatusCode } from "../shared/types";

// Nhận vào 1 schema Zod, trả về middleware Express tương ứng
export const validate = (schema: AnyZodObject) => {
  return (req: Request, res: Response, next: NextFunction) => {
    try {
      // Parse và validate toàn bộ dữ liệu request
      schema.parse({
        body: req.body,
        query: req.query,
        params: req.params,
      });

      return next();
    } catch (error) {
      if (error instanceof ZodError) {
        return res.status(HttpStatusCode.BAD_REQUEST).json({
          code: HttpStatusCode.BAD_REQUEST,
          success: false,
          details: error.errors,
        });
      }
      return res.status(500).json({ message: "Internal server error" });
    }
  };
};
