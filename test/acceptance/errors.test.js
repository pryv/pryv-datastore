/**
 * @license
 * Copyright (C) 2021–2023 Pryv https://pryv.com - All Rights Reserved
 * This program is free software; you can redistribute it and/or modify it
 * under the terms of the 3-Clause BSD License
 * SPDX-License-Identifier: BSD-3-Clause
 */

const { expect } = require('chai');
const ds = require('../../src');
const PryvDataStoreError = require('../../src/PryvDataStoreError');

describe('Errors', function () {
  it('carry their id, message, data and inner error', function () {
    const inner = new Error('cause');
    const err = /** @type {any} */ (ds.errors.invalidRequestStructure('bad request', { a: 1 }, inner));
    expect(err).to.be.instanceOf(Error);
    expect(err).to.be.instanceOf(PryvDataStoreError);
    expect(err.name).to.equal('PryvDataStoreError');
    expect(err.id).to.equal('invalid-request-structure');
    expect(err.message).to.equal('bad request');
    expect(err.data).to.deep.equal({ a: 1 });
    expect(err.innerError).to.equal(inner);
    expect(err.stack).to.be.a('string').that.includes('bad request');
  });

  it('carry the mark every copy of the package agrees on', function () {
    const err = ds.errors.unknownResource('stream', 's1', null);
    expect(PryvDataStoreError.brand).to.equal(Symbol.for('@pryv/datastore:error'));
    expect(err[Symbol.for('@pryv/datastore:error')]).to.equal(true);
    expect(new Error('plain')[Symbol.for('@pryv/datastore:error')]).to.equal(undefined);
  });
});
