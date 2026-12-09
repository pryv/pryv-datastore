export type identifier = string;
export type timestamp = number;
export type integrity = string;
export type Event = object;
export type EventsQuery = {
    /**
     * The events' state: `default` (i.e. not trashed), `trashed` or `all`
     */
    state?: string;
    /**
     * The start time of the timeframe to retrieve events for. Default is 24 hours before `toTime` if the latter is set; otherwise it is not taken into account.
     */
    fromTime?: timestamp;
    /**
     * The end time of the timeframe to retrieve events for. Default is the current time if fromTime is set.
     */
    toTime?: timestamp;
    /**
     * Streams query: an array of stream query items (see related documentation).
     */
    streams?: StreamQueryItem[];
    /**
     * If set, only events of any of the listed types will be returned.
     */
    types?: string[];
    /**
     * If `true`, only running period events will be returned.
     */
    running?: boolean;
    /**
     * If specified, only events modified since that time will be returned.
     */
    modifiedSince?: timestamp;
};
export type StreamQueryItem = object;
export type EventDeletionItem = object;
/**
 * Object to pass when creating events with attachments or adding attachments to events
 */
export type AttachmentItem = {
    /**
     * fileName
     */
    filename: string;
    /**
     * - The size of the attachment
     */
    size?: number;
    attachmentData: ReadableStream;
    /**
     * - The integrity checksum of the attachment
     */
    integrity?: integrity;
};
/**
 * Informations sent by the store after saving attachment
 */
export type AttachmentResponseItem = object;
/**
 * @param {identifier} userId
 * @param {identifier} eventId
 * @return {Promise<Event|null>}
 */
export declare function getOne(userId: string, eventId: string): Promise<any>;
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
export declare function get(userId: string, query: EventsQuery, options: {
    skip: number;
    limit: number;
    sortAscending: boolean;
}): Promise<any[]>;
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
export declare function getStreamed(userId: string, query: EventsQuery, options: {
    skip: number;
    limit: number;
    sortAscending: boolean;
}): Promise<ReadableStream<any>>;
/**
 * @param {identifier} userId
 * @param {{deletedSince: timestamp}} query
 * @param {{skip: number, limit: number, sortAscending: boolean}} [options]
 * @returns {Promise<ReadableStream<EventDeletionItem>>}
 */
export declare function getDeletionsStreamed(userId: string, query: {
    deletedSince: number;
}, options?: {
    skip: number;
    limit: number;
    sortAscending: boolean;
}): Promise<ReadableStream<any>>;
/**
 * @param {identifier} userId
 * @param {identifier} eventId
 * @returns {Promise<Event[]>}
 */
export declare function getHistory(userId: string, eventId: string): Promise<any[]>;
/**
 * @see [Create events in Pryv.io API reference](https://api.pryv.com/reference/#create-event)
 * @param {identifier} userId
 * @param {object} eventData
 * @throws {PryvDataStoreError} with id `item-already-exists`
 * @throws {PryvDataStoreError} with id `invalid-item-id`
 * @throws {PryvDataStoreError} with id `resource-is-readonly` if either storage or parent stream is read-only
 * @returns {Promise<Event>} - The created event
 */
export declare function create(userId: string, eventData: any): Promise<any>;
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
export declare function addAttachment(userId: string, eventId: string, attachmentItem: AttachmentItem): Promise<any>;
/**
 * Retrieve the specified file as a stream.
 * @param {identifier} userId
 * @param {identifier} eventId
 * @param {identifier} fileId
 * @returns {Promise<ReadableStream>}
 */
export declare function getAttachment(userId: string, eventId: string, fileId: string): Promise<ReadableStream<any>>;
/**
 * Delete the specified file.
 * @param {identifier} userId
 * @param {identifier} eventId
 * @param {identifier} fileId
 * @throws {PryvDataStoreError} with id `invalid-item-id`
 * @throws {PryvDataStoreError} with id `resource-is-readonly` if either storage or parent stream is read-only
 * @returns {Promise<AttachmentResponseItem>} - The ids and other information related to the attachments
 */
export declare function deleteAttachment(userId: string, eventId: string, fileId: string): Promise<any>;
/**
 * Update the specified event with new data (the given event data replaces the original data).
 * @param {identifier} userId
 * @param {Event} eventData - New event data
 * @throws {PryvDataStoreError} with id `resource-is-readonly` if either storage or parent stream is read-only
 * @returns {Promise<boolean>} - true if an event was updated
 */
export declare function update(userId: string, eventData: any): Promise<boolean>;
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
declare function _delete(userId: string, originalEvent: any, transaction?: any): Promise<void>;
/**
 * Export all events for a user as clean application-level objects (no engine artifacts).
 * Includes trashed/deleted events.
 * @param {identifier} userId
 * @returns {Promise<AsyncIterable<Event>>}
 */
export declare function exportAll(userId: string): Promise<AsyncIterable<any>>;
/**
 * Import events for a user from an async iterable of event objects.
 * @param {identifier} userId
 * @param {AsyncIterable<Event>|Array<Event>} items
 * @returns {Promise<void>}
 */
export declare function importAll(userId: string, items: any[] | AsyncIterable<any>): Promise<void>;
/**
 * Remove all events for a user (actual delete, not soft delete).
 * @param {identifier} userId
 * @returns {Promise<void>}
 */
export declare function clearAll(userId: string): Promise<void>;
export { _delete as delete };
