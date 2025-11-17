import { PrismaClient } from "@prisma/client";
import { NextFunction, Request, Response } from "express";

const prisma = new PrismaClient();

/**
 * Middleware to get or create user from X-User-Id header
 * Automatically creates users on their first API call
 */
export const getUserId = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const userId = req.headers["x-user-id"] as string;

  if (!userId) {
    return res.status(401).json({ error: "User ID required" });
  }

  try {
    // Check if user exists, if not create them
    let user = await prisma.user.findUnique({ where: { id: userId } });

    if (!user) {
      user = await prisma.user.create({
        data: {
          id: userId,
          email: `user-${userId}@weatheralert.com`, // Placeholder email
        },
      });
    }

    // Attach user ID to request
    (req as any).userId = userId;
    next();
  } catch (error) {
    next(error);
  }
};
