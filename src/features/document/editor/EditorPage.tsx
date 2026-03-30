import { convertFromRaw, convertToRaw, EditorState } from "draft-js";
import { StoredDocument } from "@service/documentServices";
import { updateDocumentContent } from "@service/documentServices";
import { useEffect, useRef, useState } from "react";
import EditorHeader from "./EditorHeader";
import TextEditor from "./TextEditor";

interface EditorPageProps {
  document: StoredDocument;
}

const EditorPage: React.FC<EditorPageProps> = ({ document }) => {
  const [editorState, setEditorState] = useState(EditorState.createEmpty());
  const [isFocusMode, setIsFocusMode] = useState(false);
  const hasHydratedDocument = useRef(false);
  const hydratedDocumentId = useRef<string | null>(null);

  useEffect(() => {
    if (hydratedDocumentId.current === document.id) {
      return;
    }

    hasHydratedDocument.current = false;

    if (document.editorState) {
      try {
        setEditorState(
          EditorState.createWithContent(convertFromRaw(document.editorState))
        );
      } catch {
        setEditorState(EditorState.createEmpty());
      }
    } else {
      setEditorState(EditorState.createEmpty());
    }

    hydratedDocumentId.current = document.id;
    hasHydratedDocument.current = true;
  }, [document]);

  useEffect(() => {
    if (!hasHydratedDocument.current) {
      return;
    }

    const timeoutId = window.setTimeout(() => {
      updateDocumentContent(document.id, convertToRaw(editorState.getCurrentContent()));
    }, 350);

    return () => {
      window.clearTimeout(timeoutId);
    };
  }, [document.id, editorState]);

  return (
    <>
      <EditorHeader
        documentId={document.id}
        filename={document.filename}
        editorState={editorState}
        onEditorStateChange={setEditorState}
        isFocusMode={isFocusMode}
        onToggleFocusMode={() => setIsFocusMode((value) => !value)}
      />
      <TextEditor
        editorState={editorState}
        onEditorStateChange={setEditorState}
        isFocusMode={isFocusMode}
      />
    </>
  );
};

export default EditorPage;
