import Icon from "@component/icon/Icon";
import { useToast } from "@component/toast/ToastProvider";
import { renameDocument, updateDocumentContent } from "@service/documentServices";
import { convertToRaw, EditorState, Modifier, RichUtils } from "draft-js";
import {
  Document as DocxDocument,
  HeadingLevel,
  Packer,
  Paragraph,
  TextRun,
} from "docx";
import draftToHtml from "draftjs-to-html";
import { jsPDF } from "jspdf";
import { useRouter } from "next/router";
import { useEffect, useMemo, useRef, useState } from "react";

interface EditorHeaderProps {
  documentId: string;
  filename: string;
  editorState: EditorState;
  onEditorStateChange: (nextEditorState: EditorState) => void;
  isFocusMode: boolean;
  onToggleFocusMode: () => void;
}

type MenuKey = "file" | "edit" | "view" | "insert" | "format" | "tools" | null;

const FONT_SIZE_STYLE_PREFIX = "FONTSIZE_";
const FONT_SIZE_OPTIONS = [10, 11, 12, 14, 16, 18, 24, 32] as const;
const DEFAULT_FONT_SIZE = 11;

const EditorHeader: React.FC<EditorHeaderProps> = ({
  documentId,
  filename,
  editorState,
  onEditorStateChange,
  isFocusMode,
  onToggleFocusMode,
}) => {
  const router = useRouter();
  const { showToast } = useToast();
  const [activeMenu, setActiveMenu] = useState<MenuKey>(null);
  const [isExportMenuOpen, setIsExportMenuOpen] = useState(false);
  const headerMenusRef = useRef<HTMLDivElement>(null);
  const exportMenuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!activeMenu && !isExportMenuOpen) {
      return;
    }

    const handleOutsideClick = (event: MouseEvent) => {
      if (!headerMenusRef.current?.contains(event.target as Node)) {
        setActiveMenu(null);
      }

      if (!exportMenuRef.current?.contains(event.target as Node)) {
        setIsExportMenuOpen(false);
      }
    };

    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setActiveMenu(null);
        setIsExportMenuOpen(false);
      }
    };

    window.addEventListener("mousedown", handleOutsideClick);
    window.addEventListener("keydown", handleEscape);

    return () => {
      window.removeEventListener("mousedown", handleOutsideClick);
      window.removeEventListener("keydown", handleEscape);
    };
  }, [activeMenu, isExportMenuOpen]);

  const currentContent = editorState.getCurrentContent();
  const currentSelection = editorState.getSelection();
  const currentInlineStyles = editorState.getCurrentInlineStyle();
  const currentBlockType = currentContent
    .getBlockForKey(currentSelection.getStartKey())
    .getType();
  const currentFontSize = useMemo(() => {
    const activeFontSizeStyle = currentInlineStyles
      .toArray()
      .find((styleName) => styleName.startsWith(FONT_SIZE_STYLE_PREFIX));

    if (!activeFontSizeStyle) {
      return DEFAULT_FONT_SIZE;
    }

    const parsedFontSize = Number(
      activeFontSizeStyle.replace(FONT_SIZE_STYLE_PREFIX, "")
    );

    return Number.isFinite(parsedFontSize) ? parsedFontSize : DEFAULT_FONT_SIZE;
  }, [currentInlineStyles]);

  const safeFilename = useMemo(() => {
    return filename
      .trim()
      .replace(/[^a-zA-Z0-9\s-_]/g, "")
      .replace(/\s+/g, "_") || "dokument";
  }, [filename]);

  const closeAllMenus = () => {
    setActiveMenu(null);
    setIsExportMenuOpen(false);
  };

  const getDocumentPlainText = () => currentContent.getPlainText("\n");

  const getDocumentHtml = () => {
    const rawContent = convertToRaw(currentContent);
    const bodyHtml = draftToHtml(rawContent);

    return `
      <html>
        <head>
          <meta charset="utf-8" />
          <style>
            body { font-family: Arial, Helvetica, sans-serif; font-size: 12pt; line-height: 1.6; color: #0f172a; }
            p { margin: 0 0 10px; }
            h1 { font-size: 26px; margin: 0 0 14px; }
            h2 { font-size: 21px; margin: 0 0 12px; }
            h3 { font-size: 17px; margin: 0 0 10px; }
            ul, ol { margin: 0 0 12px 22px; }
            blockquote { margin: 12px 0; padding-left: 12px; border-left: 4px solid #93c5fd; color: #334155; }
            pre { background: #f1f5f9; border-radius: 8px; padding: 10px; }
          </style>
        </head>
        <body>${bodyHtml}</body>
      </html>
    `;
  };

  const applyEditorState = (nextEditorState: EditorState) => {
    onEditorStateChange(nextEditorState);
  };

  const focusEditorSurface = () => {
    window.requestAnimationFrame(() => {
      const editorElement = window.document.querySelector<HTMLElement>(
        ".a4-editor-surface .DraftEditor-editorContainer [contenteditable='true']"
      );

      editorElement?.focus();
    });
  };

  const toggleInlineStyle = (style: string) => {
    applyEditorState(RichUtils.toggleInlineStyle(editorState, style));
  };

  const applyBlockType = (blockType: string) => {
    const selectedBlock = currentContent.getBlockForKey(currentSelection.getStartKey());

    if (selectedBlock.getType() === blockType) {
      focusEditorSurface();
      return;
    }

    applyEditorState(RichUtils.toggleBlockType(editorState, blockType));
    focusEditorSurface();
  };

  const insertTextAtCursor = (text: string) => {
    const selection = editorState.getSelection();
    const content = editorState.getCurrentContent();
    const contentWithText = Modifier.replaceText(
      content,
      selection,
      text,
      editorState.getCurrentInlineStyle()
    );
    const pushedState = EditorState.push(
      editorState,
      contentWithText,
      "insert-characters"
    );

    applyEditorState(
      EditorState.forceSelection(pushedState, contentWithText.getSelectionAfter())
    );
  };

  const insertCurrentDate = () => {
    const formattedDate = new Intl.DateTimeFormat("pl-PL", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
    }).format(new Date());

    insertTextAtCursor(formattedDate);
  };

  const insertCurrentTime = () => {
    const formattedTime = new Intl.DateTimeFormat("pl-PL", {
      hour: "2-digit",
      minute: "2-digit",
    }).format(new Date());

    insertTextAtCursor(formattedTime);
  };

  const applyFontSize = (fontSize: number) => {
    const targetStyle = `${FONT_SIZE_STYLE_PREFIX}${fontSize}`;
    const selection = editorState.getSelection();

    if (selection.isCollapsed()) {
      let inlineStyleOverride = editorState.getCurrentInlineStyle();

      FONT_SIZE_OPTIONS.forEach((sizeOption) => {
        inlineStyleOverride = inlineStyleOverride.remove(
          `${FONT_SIZE_STYLE_PREFIX}${sizeOption}`
        );
      });

      inlineStyleOverride = inlineStyleOverride.add(targetStyle);

      applyEditorState(
        EditorState.setInlineStyleOverride(editorState, inlineStyleOverride)
      );
      return;
    }

    let nextContent = editorState.getCurrentContent();

    FONT_SIZE_OPTIONS.forEach((sizeOption) => {
      nextContent = Modifier.removeInlineStyle(
        nextContent,
        selection,
        `${FONT_SIZE_STYLE_PREFIX}${sizeOption}`
      );
    });

    nextContent = Modifier.applyInlineStyle(nextContent, selection, targetStyle);

    const pushedState = EditorState.push(
      editorState,
      nextContent,
      "change-inline-style"
    );

    applyEditorState(EditorState.forceSelection(pushedState, selection));
  };

  const forceSave = () => {
    updateDocumentContent(documentId, convertToRaw(currentContent));
    showToast({
      message: "Dokument zapisany ręcznie.",
      type: "success",
    });
  };

  const renameCurrentDocument = () => {
    const newFilename = window.prompt("Podaj nową nazwę dokumentu:", filename);

    if (newFilename === null) {
      return;
    }

    const isRenamed = renameDocument(documentId, newFilename);

    if (!isRenamed) {
      showToast({
        message: "Nazwa dokumentu nie może być pusta.",
        type: "error",
      });
      return;
    }

    showToast({
      message: "Zmieniono nazwę dokumentu.",
      type: "success",
    });
  };

  const copyAllText = async () => {
    const plainText = getDocumentPlainText();

    try {
      await navigator.clipboard.writeText(plainText);
      showToast({
        message: "Skopiowano treść dokumentu do schowka.",
        type: "success",
      });
    } catch {
      showToast({
        message: "Nie udało się skopiować treści do schowka.",
        type: "error",
      });
    }
  };

  const pasteFromClipboard = async () => {
    try {
      const clipboardText = await navigator.clipboard.readText();

      if (!clipboardText) {
        showToast({
          message: "Schowek jest pusty.",
          type: "info",
        });
        return;
      }

      insertTextAtCursor(clipboardText);
      showToast({
        message: "Wklejono tekst ze schowka.",
        type: "success",
      });
    } catch {
      showToast({
        message: "Przeglądarka zablokowała odczyt schowka.",
        type: "error",
      });
    }
  };

  const clearDocumentContent = () => {
    const shouldClear = window.confirm(
      "Czy na pewno chcesz wyczyścić całą treść dokumentu?"
    );

    if (!shouldClear) {
      return;
    }

    applyEditorState(EditorState.moveFocusToEnd(EditorState.createEmpty()));
    showToast({
      message: "Wyczyszczono treść dokumentu.",
      type: "warning",
    });
  };

  const showTextStats = () => {
    const plainText = getDocumentPlainText();
    const words = plainText.trim() ? plainText.trim().split(/\s+/).length : 0;
    const characters = plainText.replace(/\n/g, "").length;

    showToast({
      message: `Statystyki: ${words} słów, ${characters} znaków.`,
      type: "info",
      durationMs: 5200,
    });
  };

  const downloadBlob = (blob: Blob, outputFilename: string) => {
    const url = URL.createObjectURL(blob);
    const link = window.document.createElement("a");

    link.href = url;
    link.download = outputFilename;
    window.document.body.appendChild(link);
    link.click();
    window.document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const buildStyledRuns = (
    text: string,
    inlineStyleRanges: Array<{ offset: number; length: number; style: string }>
  ) => {
    if (!text) {
      return [new TextRun(" ")];
    }

    const boundaries = new Set<number>([0, text.length]);

    inlineStyleRanges.forEach((range) => {
      boundaries.add(range.offset);
      boundaries.add(range.offset + range.length);
    });

    const sortedBoundaries = [...boundaries].sort((a, b) => a - b);
    const runs: TextRun[] = [];

    const resolveDocxFontSize = (styles: string[]) => {
      const fontSizeStyle = styles.find((styleName) =>
        styleName.startsWith(FONT_SIZE_STYLE_PREFIX)
      );

      if (!fontSizeStyle) {
        return undefined;
      }

      const parsedFontSize = Number(
        fontSizeStyle.replace(FONT_SIZE_STYLE_PREFIX, "")
      );

      return Number.isFinite(parsedFontSize) ? parsedFontSize * 2 : undefined;
    };

    for (let index = 0; index < sortedBoundaries.length - 1; index += 1) {
      const start = sortedBoundaries[index];
      const end = sortedBoundaries[index + 1];

      if (start === end) {
        continue;
      }

      const segmentText = text.slice(start, end);
      const activeStyles = inlineStyleRanges
        .filter((range) => range.offset <= start && range.offset + range.length > start)
        .map((range) => range.style);

      runs.push(
        new TextRun({
          text: segmentText,
          bold: activeStyles.includes("BOLD"),
          italics: activeStyles.includes("ITALIC"),
          underline: activeStyles.includes("UNDERLINE") ? {} : undefined,
          strike: activeStyles.includes("STRIKETHROUGH"),
          size: resolveDocxFontSize(activeStyles),
        })
      );
    }

    return runs.length ? runs : [new TextRun(text)];
  };

  const createDocxParagraphs = () => {
    const rawContent = convertToRaw(currentContent);
    let orderedCounter = 1;

    return rawContent.blocks.map((block, index) => {
      const previousBlock = rawContent.blocks[index - 1];

      if (block.type !== "ordered-list-item") {
        orderedCounter = 1;
      } else if (previousBlock?.type !== "ordered-list-item") {
        orderedCounter = 1;
      }

      const styledRuns = buildStyledRuns(block.text, block.inlineStyleRanges || []);

      if (block.type === "header-one") {
        return new Paragraph({
          heading: HeadingLevel.HEADING_1,
          children: styledRuns,
        });
      }

      if (block.type === "header-two") {
        return new Paragraph({
          heading: HeadingLevel.HEADING_2,
          children: styledRuns,
        });
      }

      if (block.type === "unordered-list-item") {
        return new Paragraph({
          bullet: {
            level: 0,
          },
          children: styledRuns,
        });
      }

      if (block.type === "ordered-list-item") {
        const prefixRun = new TextRun({
          text: `${orderedCounter}. `,
          bold: true,
        });
        orderedCounter += 1;

        return new Paragraph({
          children: [prefixRun, ...styledRuns],
        });
      }

      if (block.type === "blockquote") {
        return new Paragraph({
          indent: {
            left: 480,
          },
          children: styledRuns,
        });
      }

      return new Paragraph({
        children: styledRuns,
      });
    });
  };

  const exportAsTxt = () => {
    const plainText = getDocumentPlainText();
    const blob = new Blob([plainText], {
      type: "text/plain;charset=utf-8",
    });

    downloadBlob(blob, `${safeFilename}.txt`);
    showToast({
      message: "Pobrano dokument w formacie TXT.",
      type: "success",
    });
  };

  const exportAsDocx = async () => {
    try {
      const docxDocument = new DocxDocument({
        sections: [
          {
            children: createDocxParagraphs(),
          },
        ],
      });

      const blob = await Packer.toBlob(docxDocument);

      downloadBlob(blob, `${safeFilename}.docx`);
      showToast({
        message: "Pobrano dokument w formacie DOCX z formatowaniem.",
        type: "success",
      });
    } catch {
      showToast({
        message: "Nie udało się wygenerować pliku DOCX.",
        type: "error",
      });
    }
  };

  const exportAsPdf = async () => {
    const pdf = new jsPDF({
      unit: "pt",
      format: "a4",
    });

    const htmlContainer = window.document.createElement("div");
    htmlContainer.innerHTML = getDocumentHtml();
    htmlContainer.style.position = "fixed";
    htmlContainer.style.left = "-10000px";
    htmlContainer.style.top = "0";
    htmlContainer.style.width = "794px";
    htmlContainer.style.padding = "28px";

    window.document.body.appendChild(htmlContainer);

    try {
      await pdf.html(htmlContainer, {
        x: 36,
        y: 36,
        width: 523,
        windowWidth: 794,
        autoPaging: "text",
        html2canvas: {
          scale: 0.75,
          useCORS: true,
        },
      });

      pdf.save(`${safeFilename}.pdf`);
      showToast({
        message: "Pobrano dokument w formacie PDF z formatowaniem.",
        type: "success",
      });
    } catch {
      showToast({
        message: "Nie udało się wygenerować pliku PDF.",
        type: "error",
      });
    } finally {
      window.document.body.removeChild(htmlContainer);
    }
  };

  const handleExport = async (format: "txt" | "docx" | "pdf") => {
    closeAllMenus();

    if (format === "txt") {
      exportAsTxt();
      return;
    }

    if (format === "docx") {
      await exportAsDocx();
      return;
    }

    await exportAsPdf();
  };

  const menuTabs: Array<{ key: Exclude<MenuKey, null>; label: string }> = [
    { key: "file", label: "Plik" },
    { key: "edit", label: "Edycja" },
    { key: "view", label: "Widok" },
    { key: "insert", label: "Wstaw" },
    { key: "format", label: "Format" },
    { key: "tools", label: "Narzędzia" },
  ];

  const menuActionClass =
    "w-full text-left px-3 py-2 text-sm text-slate-700 rounded-lg hover:bg-slate-100 transition-colors";

  const quickActionClass = (active = false) =>
    `editor-quick-action ${active ? "editor-quick-action-active" : ""}`;

  return (
    <header
      className="sticky top-0 z-50 border-b border-slate-200 bg-white/97
      backdrop-blur-md"
    >
      <div className="mx-auto max-w-[1200px] px-3 py-3 md:px-6" ref={headerMenusRef}>
        <div className="flex items-start justify-between gap-3 pb-3 border-b border-slate-100">
          <div className="flex min-w-0 items-start gap-3 md:gap-4">
            <button
              type="button"
              onClick={() => router.push("/")}
              className="mt-1 inline-flex h-10 w-10 items-center justify-center rounded-full
              border border-blue-100 bg-blue-50 text-blue-700 transition-colors
              hover:bg-blue-100 focus-visible:outline-none focus-visible:ring-2
              focus-visible:ring-blue-300"
              aria-label="Wróć do strony głównej"
              title="Wróć do strony głównej"
            >
              <Icon name="description" size="3xl" color="blue" />
            </button>

            <div className="min-w-0">
              <p className="truncate text-base font-semibold text-slate-800 md:text-lg">
                {filename}
              </p>
              <p className="mt-0.5 text-xs text-slate-500">Tryb dokumentu A4 · autozapis lokalny</p>
            </div>
          </div>

          <div className="flex items-center gap-2 md:gap-3">
            <div className="relative" ref={exportMenuRef}>
              <button
                type="button"
                className="inline-flex items-center gap-2 rounded-xl border border-blue-200
                bg-blue-600 px-4 py-2 text-sm font-semibold text-white shadow-sm
                transition-colors hover:bg-blue-700 focus-visible:outline-none
                focus-visible:ring-2 focus-visible:ring-blue-300"
                onClick={() => {
                  setActiveMenu(null);
                  setIsExportMenuOpen((value) => !value);
                }}
                aria-label="Otwórz menu pobierania"
                title="Eksportuj dokument"
              >
                <Icon name="download" size="md" />
                <span className="hidden sm:inline">Eksportuj</span>
                <Icon name="expand_more" size="md" />
              </button>

              {isExportMenuOpen && (
                <div
                  className="absolute right-0 top-12 z-20 w-44 rounded-xl border
                  border-gray-200 bg-white p-1.5 shadow-xl"
                >
                  <button
                    type="button"
                    className="editor-export-item"
                    onClick={async () => handleExport("txt")}
                  >
                    Pobierz jako TXT
                  </button>
                  <button
                    type="button"
                    className="editor-export-item"
                    onClick={async () => handleExport("docx")}
                  >
                    Pobierz jako DOCX
                  </button>
                  <button
                    type="button"
                    className="editor-export-item"
                    onClick={async () => handleExport("pdf")}
                  >
                    Pobierz jako PDF
                  </button>
                </div>
              )}
            </div>

            <button
              type="button"
              aria-label="Menu użytkownika"
              title="Menu użytkownika"
              className="h-11 w-11 rounded-full bg-gradient-to-br from-blue-600 to-cyan-500
              text-white font-semibold shadow-md border border-blue-500/30
              flex items-center justify-center hover:brightness-105 transition-all
              focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-300"
              onClick={() => {
                showToast({
                  message: "Tryb lokalny: dokumenty zapisują się w tej przeglądarce.",
                  type: "info",
                });
              }}
            >
              TY
            </button>
          </div>
        </div>

        <div className="pt-3">
          <div className="flex flex-wrap items-center gap-1.5">
            {menuTabs.map((menuTab) => (
              <div key={menuTab.key} className="relative">
                <button
                  type="button"
                  className={`editor-top-tab ${
                    activeMenu === menuTab.key ? "editor-top-tab-active" : ""
                  }`}
                  onClick={() => {
                    setIsExportMenuOpen(false);
                    setActiveMenu((previousValue) =>
                      previousValue === menuTab.key ? null : menuTab.key
                    );
                  }}
                >
                  {menuTab.label}
                </button>

                {activeMenu === menuTab.key && (
                  <div className="editor-menu-dropdown">
                    {menuTab.key === "file" && (
                      <>
                        <button
                          type="button"
                          className={menuActionClass}
                          onClick={() => {
                            closeAllMenus();
                            renameCurrentDocument();
                          }}
                        >
                          Zmień nazwę dokumentu
                        </button>
                        <button
                          type="button"
                          className={menuActionClass}
                          onClick={async () => {
                            await handleExport("txt");
                          }}
                        >
                          Pobierz jako TXT
                        </button>
                        <button
                          type="button"
                          className={menuActionClass}
                          onClick={async () => {
                            await handleExport("docx");
                          }}
                        >
                          Pobierz jako DOCX
                        </button>
                        <button
                          type="button"
                          className={menuActionClass}
                          onClick={async () => {
                            await handleExport("pdf");
                          }}
                        >
                          Pobierz jako PDF
                        </button>
                        <button
                          type="button"
                          className={menuActionClass}
                          onClick={() => {
                            closeAllMenus();
                            router.push("/");
                          }}
                        >
                          Wróć do strony głównej
                        </button>
                      </>
                    )}

                    {menuTab.key === "edit" && (
                      <>
                        <button
                          type="button"
                          className={menuActionClass}
                          onClick={() => {
                            closeAllMenus();
                            applyEditorState(EditorState.undo(editorState));
                          }}
                        >
                          Cofnij
                        </button>
                        <button
                          type="button"
                          className={menuActionClass}
                          onClick={() => {
                            closeAllMenus();
                            applyEditorState(EditorState.redo(editorState));
                          }}
                        >
                          Ponów
                        </button>
                        <button
                          type="button"
                          className={menuActionClass}
                          onClick={async () => {
                            closeAllMenus();
                            await copyAllText();
                          }}
                        >
                          Kopiuj całą treść
                        </button>
                        <button
                          type="button"
                          className={menuActionClass}
                          onClick={async () => {
                            closeAllMenus();
                            await pasteFromClipboard();
                          }}
                        >
                          Wklej ze schowka
                        </button>
                        <button
                          type="button"
                          className={`${menuActionClass} text-red-600 hover:bg-red-50`}
                          onClick={() => {
                            closeAllMenus();
                            clearDocumentContent();
                          }}
                        >
                          Wyczyść cały dokument
                        </button>
                      </>
                    )}

                    {menuTab.key === "view" && (
                      <>
                        <button
                          type="button"
                          className={menuActionClass}
                          onClick={() => {
                            closeAllMenus();
                            onToggleFocusMode();
                          }}
                        >
                          {isFocusMode ? "Wyłącz tryb skupienia" : "Włącz tryb skupienia"}
                        </button>
                        <button
                          type="button"
                          className={menuActionClass}
                          onClick={() => {
                            closeAllMenus();
                            window.scrollTo({ top: 0, behavior: "smooth" });
                          }}
                        >
                          Przewiń na górę
                        </button>
                      </>
                    )}

                    {menuTab.key === "insert" && (
                      <>
                        <button
                          type="button"
                          className={menuActionClass}
                          onMouseDown={(event) => event.preventDefault()}
                          onClick={() => {
                            insertCurrentDate();
                            closeAllMenus();
                          }}
                        >
                          Wstaw datę
                        </button>
                        <button
                          type="button"
                          className={menuActionClass}
                          onMouseDown={(event) => event.preventDefault()}
                          onClick={() => {
                            insertCurrentTime();
                            closeAllMenus();
                          }}
                        >
                          Wstaw godzinę
                        </button>
                        <button
                          type="button"
                          className={menuActionClass}
                          onMouseDown={(event) => event.preventDefault()}
                          onClick={() => {
                            insertTextAtCursor("\n────────────\n");
                            closeAllMenus();
                          }}
                        >
                          Wstaw separator
                        </button>
                        <button
                          type="button"
                          className={menuActionClass}
                          onMouseDown={(event) => event.preventDefault()}
                          onClick={() => {
                            insertTextAtCursor("☐ ");
                            closeAllMenus();
                          }}
                        >
                          Wstaw listę zadań
                        </button>
                      </>
                    )}

                    {menuTab.key === "format" && (
                      <>
                        <button
                          type="button"
                          className={menuActionClass}
                          onMouseDown={(event) => event.preventDefault()}
                          onClick={() => {
                            closeAllMenus();
                            applyBlockType("unstyled");
                          }}
                        >
                          Akapit normalny
                        </button>
                        <button
                          type="button"
                          className={menuActionClass}
                          onMouseDown={(event) => event.preventDefault()}
                          onClick={() => {
                            closeAllMenus();
                            applyBlockType("header-one");
                          }}
                        >
                          Nagłówek 1
                        </button>
                        <button
                          type="button"
                          className={menuActionClass}
                          onMouseDown={(event) => event.preventDefault()}
                          onClick={() => {
                            closeAllMenus();
                            applyBlockType("header-two");
                          }}
                        >
                          Nagłówek 2
                        </button>
                        <button
                          type="button"
                          className={menuActionClass}
                          onMouseDown={(event) => event.preventDefault()}
                          onClick={() => {
                            closeAllMenus();
                            applyBlockType("unordered-list-item");
                          }}
                        >
                          Lista wypunktowana
                        </button>
                        <button
                          type="button"
                          className={menuActionClass}
                          onMouseDown={(event) => event.preventDefault()}
                          onClick={() => {
                            closeAllMenus();
                            applyBlockType("ordered-list-item");
                          }}
                        >
                          Lista numerowana
                        </button>
                      </>
                    )}

                    {menuTab.key === "tools" && (
                      <>
                        <button
                          type="button"
                          className={menuActionClass}
                          onClick={() => {
                            closeAllMenus();
                            showTextStats();
                          }}
                        >
                          Statystyki dokumentu
                        </button>
                        <button
                          type="button"
                          className={menuActionClass}
                          onClick={() => {
                            closeAllMenus();
                            forceSave();
                          }}
                        >
                          Zapisz teraz
                        </button>
                      </>
                    )}
                  </div>
                )}
              </div>
            ))}
          </div>

          <div className="editor-quick-toolbar mt-3">
            <select
              className="editor-block-select"
              value={currentBlockType}
              onChange={(event) => applyBlockType(event.target.value)}
              aria-label="Typ akapitu"
            >
              <option value="unstyled">Normalny akapit</option>
              <option value="header-one">Nagłówek 1</option>
              <option value="header-two">Nagłówek 2</option>
              <option value="blockquote">Cytat</option>
              <option value="unordered-list-item">Lista wypunktowana</option>
              <option value="ordered-list-item">Lista numerowana</option>
            </select>

            <select
              className="editor-block-select"
              value={currentFontSize}
              onChange={(event) => {
                const nextFontSize = Number(event.target.value);

                if (!Number.isNaN(nextFontSize)) {
                  applyFontSize(nextFontSize);
                }
              }}
              aria-label="Rozmiar czcionki"
            >
              {FONT_SIZE_OPTIONS.map((fontSizeOption) => (
                <option key={fontSizeOption} value={fontSizeOption}>
                  {fontSizeOption} pt
                </option>
              ))}
            </select>

            <button
              type="button"
              className={quickActionClass(currentInlineStyles.has("BOLD"))}
              onClick={() => toggleInlineStyle("BOLD")}
              title="Pogrubienie"
            >
              B
            </button>
            <button
              type="button"
              className={quickActionClass(currentInlineStyles.has("ITALIC"))}
              onClick={() => toggleInlineStyle("ITALIC")}
              title="Kursywa"
            >
              I
            </button>
            <button
              type="button"
              className={quickActionClass(currentInlineStyles.has("UNDERLINE"))}
              onClick={() => toggleInlineStyle("UNDERLINE")}
              title="Podkreślenie"
            >
              U
            </button>
            <button
              type="button"
              className={quickActionClass(currentInlineStyles.has("STRIKETHROUGH"))}
              onClick={() => toggleInlineStyle("STRIKETHROUGH")}
              title="Przekreślenie"
            >
              S
            </button>

            <span className="h-6 w-px bg-slate-200" />

            <button
              type="button"
              className={quickActionClass(currentBlockType === "unordered-list-item")}
              onMouseDown={(event) => event.preventDefault()}
              onClick={() => applyBlockType("unordered-list-item")}
              title="Lista wypunktowana"
            >
              • Lista
            </button>
            <button
              type="button"
              className={quickActionClass(currentBlockType === "ordered-list-item")}
              onMouseDown={(event) => event.preventDefault()}
              onClick={() => applyBlockType("ordered-list-item")}
              title="Lista numerowana"
            >
              1. Lista
            </button>

            <span className="h-6 w-px bg-slate-200" />

            <button
              type="button"
              className={quickActionClass()}
              onClick={() => applyEditorState(EditorState.undo(editorState))}
              title="Cofnij"
            >
              Cofnij
            </button>
            <button
              type="button"
              className={quickActionClass()}
              onClick={() => applyEditorState(EditorState.redo(editorState))}
              title="Ponów"
            >
              Ponów
            </button>
          </div>
        </div>
      </div>
    </header>
  );
};

export default EditorHeader;
