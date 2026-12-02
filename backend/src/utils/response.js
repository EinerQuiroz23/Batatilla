export function sendSuccess(res, data, message = 'Operación exitosa', statusCode = 200) {
  return res.status(statusCode).json({
    ok: true,
    message,
    data
  });
}
