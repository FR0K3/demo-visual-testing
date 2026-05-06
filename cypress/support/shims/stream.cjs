'use strict';

// Minimal browser-side shim for Node's `stream` module.
// Cypress runs spec/support code in the browser, but some deps (like Applitools)
// may `require('stream')` even if that codepath isn't exercised in-browser.
//
// This shim is intentionally small: it implements only what Applitools touches
// during bundle/runtime (PassThrough + basic EventEmitter + pipe/write/end).

class TinyEmitter {
  constructor() {
    /** @type {Map<string, Set<Function>>} */
    this._listeners = new Map();
  }

  on(event, handler) {
    const set = this._listeners.get(event) ?? new Set();
    set.add(handler);
    this._listeners.set(event, set);
    return this;
  }

  off(event, handler) {
    const set = this._listeners.get(event);
    if (set) set.delete(handler);
    return this;
  }

  emit(event, ...args) {
    const set = this._listeners.get(event);
    if (!set) return false;
    for (const handler of Array.from(set)) {
      try {
        handler(...args);
      } catch (e) {
        // Match Node's EventEmitter behavior: errors in handlers shouldn't crash emit.
        // Swallowing is acceptable for this shim.
      }
    }
    return set.size > 0;
  }
}

class PassThrough extends TinyEmitter {
  constructor() {
    super();
    this._ended = false;
  }

  resume() {
    return this;
  }

  write(chunk) {
    if (this._ended) return false;
    this.emit('data', chunk);
    return true;
  }

  end(chunk) {
    if (chunk !== undefined) this.write(chunk);
    if (this._ended) return;
    this._ended = true;
    this.emit('end');
    this.emit('close');
  }

  pipe(destination, options) {
    const shouldEnd = options?.end !== false;

    this.on('data', (chunk) => {
      if (typeof destination?.write === 'function') destination.write(chunk);
    });

    this.on('end', () => {
      if (shouldEnd && typeof destination?.end === 'function') destination.end();
    });

    return destination;
  }
}

module.exports = {
  PassThrough,
};
