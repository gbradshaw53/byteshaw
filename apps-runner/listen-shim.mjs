// Loaded before every app (node --import). Apps may call listen(3000) or anything else: the first server
// they start listens on the port the runner gave them (PORT), and every server only on 127.0.0.1, so the
// app is reached only through the runner.
import net from 'node:net';

const port = Number(process.env.PORT);
const original = net.Server.prototype.listen;
let first = true;

net.Server.prototype.listen = function listen(...args) {
  const callback = typeof args[args.length - 1] === 'function' ? args[args.length - 1] : undefined;
  if (first) {
    first = false;
    return original.call(this, port, '127.0.0.1', callback);
  }
  return original.call(this, 0, '127.0.0.1', callback);
};
