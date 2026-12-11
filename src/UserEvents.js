/**
 * @license
 * Copyright (C) 2021–2026 Pryv https://pryv.com - All Rights Reserved
 * This program is free software; you can redistribute it and/or modify it
 * under the terms of the 3-Clause BSD License
 * SPDX-License-Identifier: BSD-3-Clause
 */

const errors = require('./errors');

/**
 * @typedef {string} identifier
 */

/**
 * @typedef {number} timestamp
 */

/**
 * @typedef {string} integrity
 */

/**
 * @typedef {object} Event
 */

/**
 * @typedef {object} EventsQuery
 * @property {string} [state] The events' state: `default` (i.e. not trashed), `trashed` or `all`
 * @property {timestamp} [fromTime] The start time of the timeframe to retrieve events for. Default is 24 hours before `toTime` if the latter is set; otherwise it is not taken into account.
 * @property {timestamp} [toTime] The end time of the timeframe to retrieve events for. Default is the current time if fromTime is set.
 * @property {StreamQueryItem[]} [streams] Streams query: an array of stream query items (see related documentation).
 * @property {string[]} [types] If set, only events of any of the listed types will be returned.
 * @property {boolean} [running] If `true`, only running period events will be returned.
 * @property {timestamp} [modifiedSince] If specified, only events modified since that time will be returned.
 */

/**
 * @typedef {object} StreamQueryItem
 */

/**
 * @typedef {object} EventDeletionItem
 */

/**
 * Object to pass when creating events with attachments or adding attachments to events
 * @typedef {object} AttachmentItem
 * @property {string} filename fileName
 * @property {number} [size] - The size of the attachment
 * @property {ReadableStream} attachmentData
 * @property {integrity} [integrity] - The integrity checksum of the attachment
 */

/**
 * Informations sent by the store after saving attachment
 * @typedef {object} AttachmentResponseItem
 * @param {string} id - mandatory id of the attachement - unique - per event
 */

/**
 * Prototype object for per-user events data.
 * {@link DataStore#events} must return an implementation that inherits from this via {@link datastore#createUserEvents}.
 * @exports UserEvents
 */
const UserEvents = module.exports = {
  /* eslint-disable no-unused-vars */

  /**
   * @param {identifier} userId
   * @param {identifier} eventId
   * @return {Promise<Event|null>}
   */
  async getOne (userId, eventId) { throw errors.unsupportedOperation('events.getOne'); },

  /**
   * Get events for this user, sorted by `time` (a number) in the requested
   * direction: descending by default, ascending with `options.sortAscending`;
   * `options.skip` and `options.limit` apply to that sorted sequence.
   * Open-Pryv.io 2.0.0-rc.104 and later stream the result of `get` (sorted by
   * `time` in the requested direction) for a store without its own
   * `getStreamed`.
   * @param {identifier} userId
   * @param {EventsQuery} query Event query
   * @param {{skip: number, limit: number, sortAscending: boolean}} options
   * @returns {Promise<Event[]>}
   */
  async get (userId, query, options) { throw errors.unsupportedOperation('events.get'); },

  /**
   * Get events as a stream for this user, sorted by `time` (a number) in the
   * requested direction: descending by default, ascending with
   * `options.sortAscending`; `options.skip` and `options.limit` apply to that
   * sorted sequence (Pryv.io merges the streams of several stores by time).
   * Optional when `get` is implemented (Open-Pryv.io 2.0.0-rc.104 and later):
   * the core then streams the result of `get`. Implement it for large result
   * sets, so that they are not held in memory.
   * @param {identifier} userId
   * @param {EventsQuery} query Event query
   * @param {{skip: number, limit: number, sortAscending: boolean}} options
   * @returns {Promise<ReadableStream<Event>>}
   */
  async getStreamed (userId, query, options) { throw errors.unsupportedOperation('events.getStreamed'); },

  /**
   * @param {identifier} userId
   * @param {{deletedSince: timestamp}} query
   * @param {{skip: number, limit: number, sortAscending: boolean}} [options]
   * @returns {Promise<ReadableStream<EventDeletionItem>>}
   */
  async getDeletionsStreamed (userId, query, options) {
    throw errors.unsupportedOperation('events.getDeletionsStreamed');
  },

  /**
   * @param {identifier} userId
   * @param {identifier} eventId
   * @returns {Promise<Event[]>}
   */
  async getHistory (userId, eventId) {
    throw errors.unsupportedOperation('events.getHistory');
  },

  /**
   * @see [Create events in Pryv.io API reference](https://api.pryv.com/reference/#create-event)
   * @param {identifier} userId
   * @param {object} eventData
   * @throws {PryvDataStoreError} with id `item-already-exists`
   * @throws {PryvDataStoreError} with id `invalid-item-id`
   * @throws {PryvDataStoreError} with id `resource-is-readonly` if either storage or parent stream is read-only
   * @returns {Promise<Event>} - The created event
   */
  async create (userId, eventData) { throw errors.unsupportedOperation('events.create'); },

  /**
   * Add the given file to the event.
   * @param {identifier} userId
   * @param {identifier} eventId
   * @param {AttachmentItem} attachmentItem - The file's information and data
   * @throws {PryvDataStoreError} with id `item-already-exists`
   * @throws {PryvDataStoreError} with id `invalid-item-id`
   * @throws {PryvDataStoreError} with id `resource-is-readonly` if either storage or parent stream is read-only
   * @returns {Promise<Event>} - The updated event
   */
  async addAttachment (userId, eventId, attachmentItem) { throw errors.unsupportedOperation('events.addAttachment'); },

  /**
   * Retrieve the specified file as a stream.
   * @param {identifier} userId
   * @param {identifier} eventId
   * @param {identifier} fileId
   * @returns {Promise<ReadableStream>}
   */
  async getAttachment (userId, eventId, fileId) { throw errors.unsupportedOperation('events.getAttachment'); },

  /**
   * Delete the specified file.
   * @param {identifier} userId
   * @param {identifier} eventId
   * @param {identifier} fileId
   * @throws {PryvDataStoreError} with id `invalid-item-id`
   * @throws {PryvDataStoreError} with id `resource-is-readonly` if either storage or parent stream is read-only
   * @returns {Promise<AttachmentResponseItem>} - The ids and other information related to the attachments
   */
  async deleteAttachment (userId, eventId, fileId) { throw errors.unsupportedOperation('events.deleteAttachment'); },

  /**
   * Update the specified event with new data (the given event data replaces the original data).
   * @param {identifier} userId
   * @param {Event} eventData - New event data
   * @throws {PryvDataStoreError} with id `resource-is-readonly` if either storage or parent stream is read-only
   * @returns {Promise<boolean>} - true if an event was updated
   */
  async update (userId, eventData) { throw errors.unsupportedOperation('events.replace'); },

  /**
   * Delete the given event: what remains of it is a deletion item (its id and
   * `deleted` time). Trashing an event is an `update`, not a deletion.
   * @see https://api.pryv.com/reference/#delete-event
   * @param {identifier} userId
   * @param {Event} originalEvent The event as stored (in-store ids), not its id
   * @param {*} [transaction] The store transaction of the call, null or undefined without one
   * @throws {PryvDataStoreError} with id `resource-is-readonly` if either storage or parent stream is read-only
   * @returns {Promise<void>} - The result is not used
   */
  async delete (userId, originalEvent, transaction) { throw errors.unsupportedOperation('events.delete'); },

  // -- Backup / Restore methods --

  /**
   * Export all events for a user as clean application-level objects (no engine artifacts).
   * Includes trashed/deleted events.
   * @param {identifier} userId
   * @returns {Promise<AsyncIterable<Event>>}
   */
  async exportAll (userId) { throw errors.unsupportedOperation('events.exportAll'); },

  /**
   * Import events for a user from an async iterable of event objects.
   * @param {identifier} userId
   * @param {AsyncIterable<Event>|Array<Event>} items
   * @returns {Promise<void>}
   */
  async importAll (userId, items) { throw errors.unsupportedOperation('events.importAll'); },

  /**
   * Remove all events for a user (actual delete, not soft delete).
   * @param {identifier} userId
   * @returns {Promise<void>}
   */
  async clearAll (userId) { throw errors.unsupportedOperation('events.clearAll'); }
};

// limit tampering on existing properties
for (const propName of Object.getOwnPropertyNames(UserEvents)) {
  Object.defineProperty(UserEvents, propName, { configurable: false });
}
