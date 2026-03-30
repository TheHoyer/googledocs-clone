import { ContentBlock, EditorState } from "draft-js";
import dynamic from "next/dynamic";
import "react-draft-wysiwyg/dist/react-draft-wysiwyg.css";

const RichTextEditor = dynamic(
  () =>
    import("react-draft-wysiwyg").then(
      (module) => module.Editor as React.ComponentType<any>
    ),
  { ssr: false }
);

const editorCustomStyleMap: Record<string, { fontSize: string }> = {
  FONTSIZE_10: { fontSize: "10pt" },
  FONTSIZE_11: { fontSize: "11pt" },
  FONTSIZE_12: { fontSize: "12pt" },
  FONTSIZE_14: { fontSize: "14pt" },
  FONTSIZE_16: { fontSize: "16pt" },
  FONTSIZE_18: { fontSize: "18pt" },
  FONTSIZE_24: { fontSize: "24pt" },
  FONTSIZE_32: { fontSize: "32pt" },
};

const blockStyleByType = (contentBlock: ContentBlock) => {
  const blockType = contentBlock.getType();

  if (blockType === "header-one") {
    return "a4-block-header-one";
  }

  if (blockType === "header-two") {
    return "a4-block-header-two";
  }

  if (blockType === "blockquote") {
    return "a4-block-quote";
  }

  return "a4-block-paragraph";
};

interface TextEditorProps {
  editorState: EditorState;
  onEditorStateChange: (nextEditorState: EditorState) => void;
  isFocusMode: boolean;
}

const TextEditor: React.FC<TextEditorProps> = ({
  editorState,
  onEditorStateChange,
  isFocusMode,
}) => {
  const editorSurfaceClass = isFocusMode
    ? "a4-editor-surface a4-editor-surface-focus"
    : "a4-editor-surface";

  return (
    <div
      className={`min-h-screen pb-16 transition-colors ${
        isFocusMode
          ? "bg-gradient-to-b from-slate-50 via-slate-50 to-slate-100"
          : "bg-gradient-to-b from-slate-100 via-slate-100 to-slate-200"
      }`}
    >
      <div className="mx-auto max-w-[1200px] px-2 pt-5 md:px-6 md:pt-6">
      <RichTextEditor
        wrapperClassName="a4-editor-wrapper"
        editorClassName={editorSurfaceClass}
        toolbarHidden
        spellCheck
        blockStyleFn={blockStyleByType}
        customStyleMap={editorCustomStyleMap}
        editorState={editorState}
        onEditorStateChange={onEditorStateChange}
      />
      </div>
    </div>
  );
};

export default TextEditor;
