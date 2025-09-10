// Tiny wrapper so we can swap for Winston later
export function log(msg) {
  return console.log(`[${new Date().toISOString()}] ${msg}`);
}