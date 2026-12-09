import { Request, Response } from "express";
import { sendError, sendSuccess } from "../utils/response";

export const uploadSingleImage = (req: Request, res: Response) => {
  if (!req.file) {
    return sendError(res, "File gambar wajib diunggah", 400);
  }
  const url = `${req.protocol}://${req.get("host")}/uploads/${req.file.filename}`;
  return sendSuccess(
    res,
    {
      filename: req.file.filename,
      url,
      relativeUrl: `/uploads/${req.file.filename}`,
    },
    "Gambar berhasil diunggah",
    201
  );
};
