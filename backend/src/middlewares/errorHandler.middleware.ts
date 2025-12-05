// Middleware xử lý lỗi tập trung cho toàn bộ API
import { Request, Response, NextFunction } from "express";
import {
  HttpStatusCode,
  RestApiResponse,
  Error as AppError,
} from "../shared/types";

export const errorHandler = (
  err: any,
  req: Request,
  res: Response<RestApiResponse<unknown, AppError>>,
  next: NextFunction
) => {
  // Ưu tiên lấy code/status từ error, fallback về 500 nếu không có
  const status: number =
    err?.code ?? err?.status ?? HttpStatusCode.INTERNAL_SERVER_ERROR;

  // details có thể đến từ err.details hoặc err.message, nếu không có thì trả về thông báo chung
  const details: string[] =
    err?.details ?? (err?.message ? [err.message] : ["Internal server error"]);

  // Chuẩn hóa format lỗi trả về cho client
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
