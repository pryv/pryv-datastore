export type identifier = string;
/**
 * // time in UNIX time (seconds)
 */
export type timestamp = number;
export type Stream = object;
export type StreamDeletionItem = {
    id: identifier;
    deleted: timestamp;
};
/**
 * Get a stream
 * @param {identifier} userId
 * @param {object} query
 * @param {identifier} query.id '*', means root streamId. Notice parentId is not implemented by stores
 * @param {number} [query.childrenDepth=0] 0 = NO; -1 = ALL; 1.. Gives the number of levels to expand
 * @param {identifier[]} [query.excludedIds] list of streamIds to exclude from query. if childrenDepth is >0 or < 0, children of excludedIds should be excludded too
 * @param {boolean} [query.includeTrashed] (equivalent to state = 'all')
 * @returns {Promise<Stream|null>} - the stream or null if not found:
 */
export declare function getOne(userId: string, streamId: any, query: {
    id: string;
    childrenDepth?: number;
    excludedIds?: string[];
    includeTrashed?: boolean;
}): Promise<any>;
/**
 * Query streams
 * @param {identifier} userId
 * @param {object} query
 * @param {identifier} [query.parentId] '*' or `null`, means root streamId.
 * @param {number} [query.childrenDepth=0] 0 = NO; -1 = ALL; 1.. Gives the number of levels to expand
 * @param {identifier[]} [query.excludedIds] list of streamIds to exclude from query. if childrenDepth is >0 or < 0, children of excludedIds should be excludded too
 * @param {boolean} [query.includeTrashed] (equivalent to state = 'all')
 * @returns {Promise<Stream[]>} - an array of streams
 */
export declare function get(userId: string, query: {
    parentId?: string;
    childrenDepth?: number;
    excludedIds?: string[];
    includeTrashed?: boolean;
}): Promise<any[]>;
/**
 * Get the streams deleted since a given time
 * @param {identifier} userId
 * @param {object} query
 * @param {timestamp} query.deletedSince Return the deletions made since this time
 * @returns {Promise<StreamDeletionItem[]>}
 */
export declare function getDeletions(userId: string, query: {
    deletedSince: number;
}): Promise<StreamDeletionItem[]>;
/**
 * @see https://api.pryv.com/reference/#create-stream
 * @param {identifier} userId
 * @param {Stream} streamData
 * @throws item-already-exists (if item is deleted, id can be re-used)
 * @throws invalid-item-id
 * @throws resource-is-readonly <=== Thrown either because Storage or Parent stream is readonly
 * @returns {Promise<Stream>} - The created Stream
 */
export declare function create(userId: string, streamData: any): Promise<any>;
/**
 * (Optional used by tests only)
 * @param {identifier} userId
 * @param {Stream} streamData
 * @throws resource-is-readonly <=== Thrown either because Storage or Parent stream is readonly
 * @returns {Promise<Stream>} - The created Stream
 */
export declare function createDeleted(userId: string, streamData: any): Promise<any>;
/**
 * @see https://api.pryv.com/reference/#update-stream
 * @param {identifier} userId
 * @param {Object} updateData
 * @throws item-already-exists
 * @throws resource-is-readonly <=== Thrown because item cannot be updated
 * @returns {Promise<Stream>} - The update Stream
 */
export declare function update(userId: string, updateData: any): Promise<any>;
/**
 * @see https://api.pryv.com/reference/#delete-stream
 * @param {identifier} userId
 * @param {identifier} streamId
 * @throws resource-is-readonly <=== Thrown because item cannot be updated
 * @returns {Promise<Stream|StreamDeletionItem>} - The trashed Stream
 */
declare function _delete(userId: string, streamId: string): Promise<any>;
/**
 * Export all streams for a user as clean application-level objects (no engine artifacts).
 * Includes trashed/deleted streams.
 * @param {identifier} userId
 * @returns {Promise<AsyncIterable<Stream>>}
 */
export declare function exportAll(userId: string): Promise<AsyncIterable<any>>;
/**
 * Import streams for a user from an async iterable of stream objects.
 * @param {identifier} userId
 * @param {AsyncIterable<Stream>|Array<Stream>} items
 * @returns {Promise<void>}
 */
export declare function importAll(userId: string, items: any[] | AsyncIterable<any>): Promise<void>;
/**
 * Remove all streams for a user (actual delete, not soft delete).
 * @param {identifier} userId
 * @returns {Promise<void>}
 */
export declare function clearAll(userId: string): Promise<void>;
export { _delete as delete };
