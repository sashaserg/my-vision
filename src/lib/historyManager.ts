export const HISTORY_MAX_SIZE = 30;

export interface Snapshot<T> {
  data: T;
}

export interface HistoryState<T> {
  past: Snapshot<T>[];
  future: Snapshot<T>[];
}

export function createInitialHistory<T>(): HistoryState<T> {
  return {
    past: [],
    future: [],
  };
}

export function createSnapshot<T>(data: T): Snapshot<T> {
  return { data };
}

/** Commits a snapshot to history, clearing the redo stack */
export function commitHistory<T>(
  history: HistoryState<T>,
  snapshot: Snapshot<T>
): HistoryState<T> {
  const newPast = [...history.past, snapshot];
  if (newPast.length > HISTORY_MAX_SIZE) {
    newPast.shift();
  }
  return { past: newPast, future: [] };
}

export function getUndoSnapshot<T>(history: HistoryState<T>): Snapshot<T> | null {
  if (history.past.length === 0) {
    return null;
  }
  return history.past[history.past.length - 1];
}

export function applyUndo<T>(
  history: HistoryState<T>,
  currentSnapshot: Snapshot<T>
): HistoryState<T> {
  if (history.past.length === 0) {
    return history;
  }
  
  const newPast = [...history.past];
  newPast.pop(); // Remove the snapshot we're restoring
  
  return {
    past: newPast,
    future: [currentSnapshot, ...history.future],
  };
}

export function getRedoSnapshot<T>(history: HistoryState<T>): Snapshot<T> | null {
  if (history.future.length === 0) {
    return null;
  }
  return history.future[0];
}

export function applyRedo<T>(
  history: HistoryState<T>,
  currentSnapshot: Snapshot<T>
): HistoryState<T> {
  if (history.future.length === 0) {
    return history;
  }
  
  const newFuture = [...history.future];
  newFuture.shift(); // Remove the snapshot we're restoring
  
  return {
    past: [...history.past, currentSnapshot],
    future: newFuture,
  };
}

export function canUndo<T>(history: HistoryState<T>): boolean {
  return history.past.length > 0;
}

export function canRedo<T>(history: HistoryState<T>): boolean {
  return history.future.length > 0;
}
