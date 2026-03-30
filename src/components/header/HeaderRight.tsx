import Icon from "@component/icon/Icon";
import IconButton from "@component/icon/IconButton";
import { useToast } from "@component/toast/ToastProvider";
import {
  clearAllDocuments,
  getMostRecentDocument,
  listDocuments,
} from "@service/documentServices";
import { scrollToSectionById } from "@service/navigationServices";
import { useRouter } from "next/router";
import { useEffect, useRef, useState } from "react";

interface HeaderRightProps {}

const HeaderRight: React.FC<HeaderRightProps> = () => {
  const router = useRouter();
  const { showToast } = useToast();
  const [isAppsMenuOpen, setIsAppsMenuOpen] = useState(false);
  const [isProfileMenuOpen, setIsProfileMenuOpen] = useState(false);
  const appsMenuRef = useRef<HTMLDivElement>(null);
  const profileMenuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!isAppsMenuOpen && !isProfileMenuOpen) {
      return;
    }

    const handleOutsideClick = (event: MouseEvent) => {
      if (!appsMenuRef.current?.contains(event.target as Node)) {
        setIsAppsMenuOpen(false);
      }

      if (!profileMenuRef.current?.contains(event.target as Node)) {
        setIsProfileMenuOpen(false);
      }
    };

    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setIsAppsMenuOpen(false);
        setIsProfileMenuOpen(false);
      }
    };

    window.addEventListener("mousedown", handleOutsideClick);
    window.addEventListener("keydown", handleEscape);

    return () => {
      window.removeEventListener("mousedown", handleOutsideClick);
      window.removeEventListener("keydown", handleEscape);
    };
  }, [isAppsMenuOpen, isProfileMenuOpen]);

  const scrollToSection = (sectionId: string) => {
    const didScroll = scrollToSectionById(sectionId);

    if (!didScroll) {
      window.location.hash = sectionId;
    }
  };

  const openLatestDocument = () => {
    const latestDocument = getMostRecentDocument();

    setIsAppsMenuOpen(false);

    if (!latestDocument) {
      scrollToSection("nowy-dokument");
      showToast({
        message: "Nie masz jeszcze zadnych dokumentow.",
        type: "info",
      });
      return;
    }

    router.push(`/doc/${latestDocument.id}`);
  };

  const clearWorkspace = () => {
    const documentsCount = listDocuments().length;

    if (documentsCount === 0) {
      setIsProfileMenuOpen(false);
      showToast({
        message: "Brak dokumentow do wyczyszczenia.",
        type: "info",
      });
      return;
    }

    const confirmed = window.confirm(
      "Czy na pewno chcesz usunąć wszystkie dokumenty z pamięci przeglądarki?"
    );

    if (!confirmed) {
      return;
    }

    clearAllDocuments();
    setIsProfileMenuOpen(false);
    showToast({
      message:
        documentsCount === 1
          ? "Usunieto 1 dokument z przestrzeni roboczej."
          : `Usunieto ${documentsCount} dokumentow z przestrzeni roboczej.`,
      type: "warning",
    });
    router.push("/");
  };

  return (
    <div className="flex items-center">
      <div className="relative hidden md:inline-flex" ref={appsMenuRef}>
        <IconButton
          rounded
          className="h-11 w-11 ml-6"
          onClick={() => setIsAppsMenuOpen((value) => !value)}
          ariaLabel="Otwórz panel narzędzi"
          title="Panel narzędzi"
        >
          <Icon name="apps" size="3xl" color="gray" />
        </IconButton>

        {isAppsMenuOpen && (
          <div
            className="absolute right-0 top-14 w-64 rounded-xl border border-gray-200
            bg-white p-2 shadow-xl"
          >
            <button
              type="button"
              onClick={openLatestDocument}
              className="w-full text-left px-3 py-2 rounded-lg text-sm text-gray-700
              hover:bg-gray-100 transition-colors"
            >
              Otwórz ostatni dokument
            </button>
            <button
              type="button"
              onClick={() => {
                setIsAppsMenuOpen(false);
                scrollToSection("nowy-dokument");
              }}
              className="w-full text-left px-3 py-2 rounded-lg text-sm text-gray-700
              hover:bg-gray-100 transition-colors"
            >
              Przejdź do sekcji tworzenia
            </button>
            <button
              type="button"
              onClick={() => {
                setIsAppsMenuOpen(false);
                scrollToSection("lista-dokumentow");
              }}
              className="w-full text-left px-3 py-2 rounded-lg text-sm text-gray-700
              hover:bg-gray-100 transition-colors"
            >
              Przejdź do listy dokumentów
            </button>
          </div>
        )}
      </div>

      <div className="relative ml-3" ref={profileMenuRef}>
        <button
          type="button"
          onClick={() => setIsProfileMenuOpen((value) => !value)}
          aria-label="Otwórz menu użytkownika"
          title="Menu użytkownika"
          className="h-11 w-11 rounded-full bg-gradient-to-br from-blue-600 to-cyan-500
          text-white font-semibold shadow-md border border-blue-500/30
          flex items-center justify-center hover:brightness-105 transition-all
          focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-300"
        >
          TY
        </button>

        {isProfileMenuOpen && (
          <div
            className="absolute right-0 top-14 w-72 rounded-xl border border-gray-200
            bg-white p-3 shadow-xl"
          >
            <div className="px-2 pb-2 border-b border-gray-100">
              <p className="text-sm font-semibold text-gray-800">Pracujesz lokalnie</p>
              <p className="text-xs text-gray-500">Dokumenty zapisują się w przeglądarce.</p>
            </div>
            <div className="pt-2 space-y-1">
              <button
                type="button"
                onClick={() => {
                  setIsProfileMenuOpen(false);
                  router.reload();
                }}
                className="w-full text-left px-3 py-2 rounded-lg text-sm text-gray-700
                hover:bg-gray-100 transition-colors"
              >
                Odśwież aplikację
              </button>
              <button
                type="button"
                onClick={clearWorkspace}
                className="w-full text-left px-3 py-2 rounded-lg text-sm text-red-600
                hover:bg-red-50 transition-colors"
              >
                Wyczyść wszystkie dokumenty
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default HeaderRight;
