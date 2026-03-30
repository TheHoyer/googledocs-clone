import Icon from "@component/icon/Icon";
import IconButton from "@component/icon/IconButton";
import { useToast } from "@component/toast/ToastProvider";
import {
  deleteDocument,
  getDocument,
  renameDocument,
  restoreDocument,
} from "@service/documentServices";
import { useRouter } from "next/router";
import { useEffect, useRef, useState } from "react";

interface RecentDocumentProps {
  id: string;
  filename: string;
  date: string;
}

const RecentDocument: React.FC<RecentDocumentProps> = ({
  id,
  filename,
  date,
}) => {
  const router = useRouter();
  const { showToast } = useToast();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const actionsRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!isMenuOpen) {
      return;
    }

    const handleOutsideClick = (event: MouseEvent) => {
      if (!actionsRef.current?.contains(event.target as Node)) {
        setIsMenuOpen(false);
      }
    };

    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setIsMenuOpen(false);
      }
    };

    window.addEventListener("mousedown", handleOutsideClick);
    window.addEventListener("keydown", handleEscape);

    return () => {
      window.removeEventListener("mousedown", handleOutsideClick);
      window.removeEventListener("keydown", handleEscape);
    };
  }, [isMenuOpen]);

  const openDocument = () => {
    router.push(`/doc/${id}`);
  };

  const handleRename = (event: React.MouseEvent<HTMLButtonElement>) => {
    event.stopPropagation();

    const newFilename = window.prompt("Podaj nową nazwę dokumentu:", filename);

    if (newFilename === null) {
      setIsMenuOpen(false);
      return;
    }

    const isRenamed = renameDocument(id, newFilename);

    if (!isRenamed) {
      showToast({
        message: "Nazwa dokumentu nie moze byc pusta.",
        type: "error",
      });
      return;
    }

    showToast({
      message: `Zmieniono nazwe dokumentu na: ${newFilename.trim()}`,
      type: "success",
    });
    setIsMenuOpen(false);
  };

  const handleDelete = (event: React.MouseEvent<HTMLButtonElement>) => {
    event.stopPropagation();

    const removedDocument = getDocument(id);

    if (!removedDocument) {
      showToast({
        message: "Nie znaleziono dokumentu do usuniecia.",
        type: "error",
      });
      return;
    }

    const isDeleted = deleteDocument(id);

    if (!isDeleted) {
      showToast({
        message: "Nie udalo sie usunac dokumentu.",
        type: "error",
      });
      return;
    }

    showToast({
      message: `Usunieto dokument: ${removedDocument.filename}`,
      type: "warning",
      durationMs: 7000,
      actionLabel: "Cofnij",
      onAction: () => {
        const restored = restoreDocument(removedDocument);

        showToast({
          message: restored
            ? `Przywrocono dokument: ${removedDocument.filename}`
            : "Nie udalo sie przywrocic dokumentu.",
          type: restored ? "success" : "error",
        });
      },
    });

    setIsMenuOpen(false);
  };

  return (
    <div
      className="relative flex items-center p-4 rounded-xl cursor-pointer border
      border-transparent hover:border-slate-200 hover:bg-slate-50 text-gray-700
      text-sm transition-colors"
      onClick={openDocument}
    >
      <Icon name="article" size="3xl" color="blue" />
      <p className="flex-grow pl-5 w-10 pr-10 truncate">{filename}</p>
      <p className="pr-3 text-sm text-gray-500 hidden sm:block">{date}</p>

      <div className="relative" ref={actionsRef}>
        <IconButton
          rounded
          className="h-9 w-9"
          onClick={(event) => {
            event.stopPropagation();
            setIsMenuOpen((value) => !value);
          }}
          ariaLabel={`Akcje dla dokumentu ${filename}`}
          title="Akcje dokumentu"
        >
          <Icon name="more_vert" size="3xl" />
        </IconButton>

        {isMenuOpen && (
          <div
            className="absolute right-0 top-10 z-20 w-44 rounded-xl border
            border-gray-200 bg-white p-1 shadow-xl"
            onClick={(event) => event.stopPropagation()}
          >
            <button
              type="button"
              className="w-full text-left px-3 py-2 text-sm rounded-lg
              hover:bg-gray-100 transition-colors"
              onClick={(event) => {
                event.stopPropagation();
                setIsMenuOpen(false);
                openDocument();
              }}
            >
              Otwórz
            </button>
            <button
              type="button"
              className="w-full text-left px-3 py-2 text-sm rounded-lg
              hover:bg-gray-100 transition-colors"
              onClick={handleRename}
            >
              Zmień nazwę
            </button>
            <button
              type="button"
              className="w-full text-left px-3 py-2 text-sm rounded-lg text-red-600
              hover:bg-red-50 transition-colors"
              onClick={handleDelete}
            >
              Usuń
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default RecentDocument;
