/**
 * @license
 * Copyright (C) 2021–2026 Pryv https://pryv.com - All Rights Reserved
 * This program is free software; you can redistribute it and/or modify it
 * under the terms of the 3-Clause BSD License
 * SPDX-License-Identifier: BSD-3-Clause
 */
const server = require('./server');

const dummy = require('../dummy');

function debugMiddleware (req, res, next) {
  console.log({ method: req.method, url: req.url, body: req.body });
  next();
}

(async () => {
  await dummy.init();
  await server(dummy, 5005, { middleware: debugMiddleware });
})();
