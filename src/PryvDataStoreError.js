/**
 * @license
 * Copyright (C) 2021–2026 Pryv https://pryv.com - All Rights Reserved
 * This program is free software; you can redistribute it and/or modify it
 * under the terms of the 3-Clause BSD License
 * SPDX-License-Identifier: BSD-3-Clause
 */

module.exports = PryvDataStoreError;

// Mark of the errors of every copy of this package: a registered symbol, so
// that Pryv.io recognises them whichever copy of `@pryv/datastore` a store
// resolves (the `instanceof` of one copy fails on the errors of another).
const BRAND = Symbol.for('@pryv/datastore:error');

/**
 * Constructor for data store errors.
 * @param {string} id
 * @param {string} message
 * @param {*} [data]
 * @param {Error} [innerError]
 */
function PryvDataStoreError (id, message, data = null, innerError = null) {
  // Error.call() returns a new error and sets nothing on `this`.
  this.message = message == null ? '' : String(message);
  if (Error.captureStackTrace) Error.captureStackTrace(this, PryvDataStoreError);
  this.id = id;
  this.data = data;
  this.innerError = innerError;
}

PryvDataStoreError.prototype = Object.create(Error.prototype);
PryvDataStoreError.prototype.name = 'PryvDataStoreError';
PryvDataStoreError.prototype.constructor = PryvDataStoreError;
Object.defineProperty(PryvDataStoreError.prototype, BRAND, { value: true });

/**
 * The mark (`Symbol.for('@pryv/datastore:error')`) set on every data store
 * error: `err[PryvDataStoreError.brand] === true`.
 * @type {symbol}
 */
PryvDataStoreError.brand = BRAND;
