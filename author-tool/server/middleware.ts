import type { Request, Response, NextFunction } from 'express';

export class AppError extends Error {
  constructor(
    public statusCode: number,
    message: string,
  ) {
    super(message);
    this.name = 'AppError';
  }
}

type AsyncRequestHandler<P> = (req: Request<P>, res: Response, next: NextFunction) => Promise<void>;

export function asyncHandler<P = Request['params']>(fn: AsyncRequestHandler<P>) {
  return (req: Request<P>, res: Response, next: NextFunction) => {
    fn(req, res, next).catch(next);
  };
}

export function errorMiddleware(err: Error, _req: Request, res: Response, _next: NextFunction): void {
  if (err instanceof AppError) {
    res.status(err.statusCode).json({ success: false, error: err.message });
    return;
  }
  console.error('[Error]', err);
  res.status(500).json({ success: false, error: err.message || '서버 오류가 발생했습니다.' });
}
