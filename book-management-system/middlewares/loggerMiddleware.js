function pad(n) {
  return String(n).padStart(2, "0");
}

function formatTimestamp(d) {
  const yyyy = d.getFullYear();
  const mm = pad(d.getMonth() + 1);
  const dd = pad(d.getDate());
  const hh = pad(d.getHours());
  const min = pad(d.getMinutes());
  const ss = pad(d.getSeconds());
  return `${yyyy}-${mm}-${dd} ${hh}:${min}:${ss}`;
}

function loggerMiddleware(req, res, next) {
  const now = new Date();
  console.log(`[${formatTimestamp(now)}] ${req.method} ${req.originalUrl}`);
  next();
}

module.exports = { loggerMiddleware };
