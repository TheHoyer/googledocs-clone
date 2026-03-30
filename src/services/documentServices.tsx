import type { RawDraftContentState } from "draft-js";

export interface StoredDocument {
  id: string;
  filename: string;
  createdAt: string;
  updatedAt: string;
  editorState: RawDraftContentState | null;
}

interface StoredDocumentsState {
  documents: StoredDocument[];
}

const STORAGE_KEY = "docs-workspace-v1";
const LOCAL_DOCUMENTS_UPDATED_EVENT = "local-documents-updated";

const EMPTY_STATE: StoredDocumentsState = {
  documents: [],
};

const isBrowser = () => typeof window !== "undefined";

const readState = (): StoredDocumentsState => {
  if (!isBrowser()) {
    return EMPTY_STATE;
  }

  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);

    if (!raw) {
      return EMPTY_STATE;
    }

    const parsed = JSON.parse(raw) as StoredDocumentsState;

    if (!Array.isArray(parsed?.documents)) {
      return EMPTY_STATE;
    }

    return {
      documents: parsed.documents,
    };
  } catch {
    return EMPTY_STATE;
  }
};

const writeState = (state: StoredDocumentsState) => {
  if (!isBrowser()) {
    return;
  }

  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  window.dispatchEvent(new Event(LOCAL_DOCUMENTS_UPDATED_EVENT));
};

const sortByUpdatedDate = (documents: StoredDocument[]) => {
  return [...documents].sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
};

const createDocumentId = (): string => {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return crypto.randomUUID();
  }

  return `doc_${Date.now()}_${Math.random().toString(36).slice(2, 10)}`;
};

export const listDocuments = (): StoredDocument[] => {
  return sortByUpdatedDate(readState().documents);
};

export const getDocument = (id: string): StoredDocument | undefined => {
  return readState().documents.find((document) => document.id === id);
};

export const createDocument = (filename: string): StoredDocument | null => {
  const trimmedFilename = filename.trim();

  if (!trimmedFilename) {
    return null;
  }

  const timestamp = new Date().toISOString();
  const newDocument: StoredDocument = {
    id: createDocumentId(),
    filename: trimmedFilename,
    createdAt: timestamp,
    updatedAt: timestamp,
    editorState: null,
  };

  const state = readState();

  writeState({
    documents: [newDocument, ...state.documents],
  });

  return newDocument;
};

export const renameDocument = (id: string, filename: string): boolean => {
  const trimmedFilename = filename.trim();

  if (!trimmedFilename) {
    return false;
  }

  const state = readState();
  let hasChanges = false;

  const updatedDocuments = state.documents.map((document) => {
    if (document.id !== id) {
      return document;
    }

    hasChanges = true;

    return {
      ...document,
      filename: trimmedFilename,
      updatedAt: new Date().toISOString(),
    };
  });

  if (!hasChanges) {
    return false;
  }

  writeState({
    documents: updatedDocuments,
  });

  return true;
};

export const deleteDocument = (id: string): boolean => {
  const state = readState();
  const filteredDocuments = state.documents.filter((document) => document.id !== id);

  if (filteredDocuments.length === state.documents.length) {
    return false;
  }

  writeState({
    documents: filteredDocuments,
  });

  return true;
};

export const restoreDocument = (documentToRestore: StoredDocument): boolean => {
  if (!documentToRestore?.id) {
    return false;
  }

  const state = readState();
  const alreadyExists = state.documents.some(
    (document) => document.id === documentToRestore.id
  );

  if (alreadyExists) {
    return false;
  }

  writeState({
    documents: [
      {
        ...documentToRestore,
        updatedAt: new Date().toISOString(),
      },
      ...state.documents,
    ],
  });

  return true;
};

export const clearAllDocuments = (): void => {
  writeState({
    documents: [],
  });
};

export const getMostRecentDocument = (): StoredDocument | undefined => {
  return listDocuments()[0];
};

export const updateDocumentContent = (
  id: string,
  editorState: RawDraftContentState
) => {
  const state = readState();
  let hasChanges = false;

  const updatedDocuments = state.documents.map((document) => {
    if (document.id !== id) {
      return document;
    }

    hasChanges = true;

    return {
      ...document,
      editorState,
      updatedAt: new Date().toISOString(),
    };
  });

  if (!hasChanges) {
    return;
  }

  writeState({
    documents: updatedDocuments,
  });
};

export const subscribeToDocuments = (callback: () => void): (() => void) => {
  if (!isBrowser()) {
    return () => {};
  }

  const handler = () => callback();

  window.addEventListener("storage", handler);
  window.addEventListener(LOCAL_DOCUMENTS_UPDATED_EVENT, handler);

  return () => {
    window.removeEventListener("storage", handler);
    window.removeEventListener(LOCAL_DOCUMENTS_UPDATED_EVENT, handler);
  };
};

export const formatDocumentDate = (dateISO: string): string => {
  const parsedDate = new Date(dateISO);

  if (Number.isNaN(parsedDate.getTime())) {
    return "-";
  }

  return new Intl.DateTimeFormat("pl-PL", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(parsedDate);
};
