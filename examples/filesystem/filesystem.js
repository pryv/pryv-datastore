/**
 * @license
 * Copyright (C) 2021–2026 Pryv https://pryv.com - All Rights Reserved
 * This program is free software; you can redistribute it and/or modify it
 * under the terms of the 3-Clause BSD License
 * SPDX-License-Identifier: BSD-3-Clause
 */
const fs = require('fs-extra');
const ds = require('../../'); // datastore
const path = require('path');

const createFSUserEvents = require('./fs-events');
const createFSUserStreams = require('./fs-streams');
const { idForSubPath, subPathForId } = require('./pathUtils');

/**
 * Map a filesystem and exposes to Pryv
 * expected settings
 * @property {settings} Object
 * @property {settings.basePath} string - the path to map
 */
module.exports = ds.createDataStore({

  async init (params) {
    this.settings = params?.settings || {};
    this.streams = createFSUserStreams(this);
    this.events = createFSUserEvents(this);
    try {
      if (!this.settings.basePath) throw new Error('Null settings.basePath parameter');
      if (!fs.existsSync(this.settings.basePath)) throw new Error('Non existant path settings.basePath: ' + this.settings.basePath);
    } catch (err) {
      throw ds.errors.invalidRequestStructure('Missing or invalid basePath setting', this.settings.basePath, err);
    }
    return this;
  },

  /**
   * get the full path of this itemId
   * @param {string} userId
   * @param {string} itemName
   * @returns {FullPath}
   */
  fullPathForSub (userId, itemName) {
    itemName = itemName || '';
    return path.join(this.settings.basePath, userId, itemName);
  },

  async deleteUser (userId) { // eslint-disable-line no-unused-vars
    await fs.emptyDir(this.fullPathForSub(userId));
  },

  /**
   * @param {string} userId
   * @param {path} directory
   * @param {int} depth
   * @param {Function} inspector - called for each directory params (dir, depth)
   */
  async inspect (userId, directory, depth, inspector) {

  },

  subPathForFull (userId, fullPath) {
    return fullPath.substring(this.fullPathForSub(userId).length + 1);
  },

  /**
   * Generates a reversible id matching to the file path
   * @param {*} userId
   * @param {*} fullPath
   * @returns
   */
  idForFullPath (userId, fullPath) {
    // remove basePath
    const subPath = this.subPathForFull(userId, fullPath);
    return idForSubPath(subPath);
  },

  fullPathForId (userId, itemId) {
    const subPath = subPathForId(itemId);
    return this.fullPathForSub(userId, subPath);
  },

  /**
   * The files of the user's directory: their number and their size, in bytes
   * (`sizeKb` is the contract's name for a size in bytes).
   * @param {string} userId
   * @returns {Promise<object>} - a `UserStorageInfos`
   */
  async getUserStorageInfos (userId) {
    const files = { count: 0, sizeKb: 0 };
    async function walk (dir) {
      let entries;
      try {
        entries = await fs.readdir(dir, { withFileTypes: true });
      } catch (err) {
        if (err.code === 'ENOENT') return; // nothing stored for this user yet
        throw err;
      }
      for (const entry of entries) {
        const full = path.join(dir, entry.name);
        if (entry.isDirectory()) {
          await walk(full);
        } else if (entry.isFile()) {
          files.count++;
          files.sizeKb += (await fs.stat(full)).size;
        }
      }
    }
    await walk(this.fullPathForSub(userId));
    return { files };
  }
});
