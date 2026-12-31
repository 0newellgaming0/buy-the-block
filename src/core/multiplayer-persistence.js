/**
 * Offline-first multiplayer/save synchronization foundation.
 * This module deliberately contains no network, server, account, or platform SDK code.
 * A future client adapter may consume the exported snapshot envelopes and outbox.
 */
export const MULTIPLAYER_PROTOCOL_VERSION = 1;
export const MULTIPLAYER_STORAGE_KEY = 'buy-the-block.multiplayer.outbox.v1';

const isRecord = value => value !== null && typeof value === 'object' && !Array.isArray(value);
const clone = value => JSON.parse(JSON.stringify(value));

export function createSnapshotEnvelope(state, metadata = {}) {
  if (!isRecord(state)) throw new TypeError('Snapshot state must be an object.');
  const revision = Number.isSafeInteger(metadata.revision) && metadata.revision > 0 ? metadata.revision : 1;
  return {
    protocolVersion: MULTIPLAYER_PROTOCOL_VERSION,
    kind: 'save-snapshot',
    snapshotId: String(metadata.snapshotId || `local-${revision}`),
    actorId: String(metadata.actorId || 'local-player'),
    roomId: String(metadata.roomId || 'local-save'),
    revision,
    parentRevision: Number.isSafeInteger(metadata.parentRevision) && metadata.parentRevision >= 0 ? metadata.parentRevision : revision - 1,
    createdAt: String(metadata.createdAt || new Date().toISOString()),
    state: clone(state)
  };
}

export function validateSnapshotEnvelope(envelope) {
  if (!isRecord(envelope) || envelope.protocolVersion !== MULTIPLAYER_PROTOCOL_VERSION || envelope.kind !== 'save-snapshot') return false;
  if (!['snapshotId', 'actorId', 'roomId', 'createdAt'].every(key => typeof envelope[key] === 'string' && envelope[key].length > 0)) return false;
  if (!Number.isSafeInteger(envelope.revision) || envelope.revision < 1 || !Number.isSafeInteger(envelope.parentRevision) || envelope.parentRevision < 0) return false;
  return isRecord(envelope.state);
}

/** Deterministic local conflict policy. Equal revisions use snapshotId lexical order. */
export function reconcileSnapshots(local, incoming) {
  if (!validateSnapshotEnvelope(local) || !validateSnapshotEnvelope(incoming)) throw new TypeError('Both save snapshots must be valid envelopes.');
  if (local.roomId !== incoming.roomId) throw new Error('Cannot reconcile snapshots from different save rooms.');
  if (incoming.revision !== local.revision) return clone(incoming.revision > local.revision ? incoming : local);
  return clone(incoming.snapshotId.localeCompare(local.snapshotId) > 0 ? incoming : local);
}

export class OfflineMultiplayerPersistence {
  constructor({ storage = globalThis.localStorage, actorId = 'local-player', roomId = 'local-save' } = {}) {
    this.storage = storage;
    this.actorId = String(actorId);
    this.roomId = String(roomId);
    this.revision = 0;
    this.outbox = [];
    this.restore();
  }
  restore() {
    try {
      const raw = this.storage?.getItem(MULTIPLAYER_STORAGE_KEY);
      const parsed = raw ? JSON.parse(raw) : [];
      this.outbox = Array.isArray(parsed) ? parsed.filter(validateSnapshotEnvelope) : [];
      this.revision = this.outbox.reduce((max, item) => Math.max(max, item.revision), 0);
    } catch { this.outbox = []; this.revision = 0; }
    return this.pending();
  }
  persist() {
    try { this.storage?.setItem(MULTIPLAYER_STORAGE_KEY, JSON.stringify(this.outbox)); return true; }
    catch { return false; }
  }
  queueSnapshot(state, { snapshotId, createdAt } = {}) {
    const envelope = createSnapshotEnvelope(state, {
      actorId: this.actorId, roomId: this.roomId,
      revision: ++this.revision, parentRevision: this.revision - 1,
      snapshotId: snapshotId || `${this.actorId}-${this.revision}`, createdAt
    });
    // Keep only the newest full snapshot: it subsumes older unsent full-state snapshots.
    this.outbox = [envelope];
    this.persist();
    return clone(envelope);
  }
  pending() { return this.outbox.map(clone); }
  acknowledge(snapshotId) {
    const before = this.outbox.length;
    this.outbox = this.outbox.filter(item => item.snapshotId !== snapshotId);
    this.persist();
    return before !== this.outbox.length;
  }
  acceptSnapshot(incoming) {
    if (!validateSnapshotEnvelope(incoming)) throw new TypeError('Incoming save snapshot is invalid.');
    if (incoming.roomId !== this.roomId) throw new Error('Incoming save belongs to a different local save room.');
    const current = this.outbox[0];
    const accepted = current ? reconcileSnapshots(current, incoming) : clone(incoming);
    this.revision = Math.max(this.revision, accepted.revision);
    this.outbox = [accepted];
    this.persist();
    return clone(accepted);
  }
  exportQueue() { return JSON.stringify({ protocolVersion: MULTIPLAYER_PROTOCOL_VERSION, outbox: this.pending() }, null, 2); }
}
