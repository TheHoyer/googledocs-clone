import Icon from "@component/icon/Icon";
import IconButton from "@component/icon/IconButton";
import { scrollToSectionById } from "@service/navigationServices";
import { useRouter } from "next/router";
import { useEffect, useRef, useState } from "react";

interface HeaderLeftProps {}

const HeaderLeft: React.FC<HeaderLeftProps> = () => {
  const router = useRouter();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!isMenuOpen) {
      return;
    }

    const handleOutsideClick = (event: MouseEvent) => {
      if (!menuRef.current?.contains(event.target as Node)) {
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

  const scrollToSection = (sectionId: string) => {
    const didScroll = scrollToSectionById(sectionId);

    if (!didScroll) {
      window.location.hash = sectionId;
    }

    setIsMenuOpen(false);
  };

  return (
    <div className="flex items-center">
      <div className="relative hidden md:inline-flex" ref={menuRef}>
        <IconButton
          rounded
          className="h-11 w-11"
          onClick={() => setIsMenuOpen((value) => !value)}
          ariaLabel="Otwórz menu skrótów"
          title="Menu skrótów"
        >
          <Icon name="menu" size="3xl" />
        </IconButton>

        {isMenuOpen && (
          <div
            className="absolute left-0 top-14 w-64 rounded-xl border border-gray-200
            bg-white p-2 shadow-xl"
          >
            <button
              type="button"
              onClick={() => scrollToSection("nowy-dokument")}
              className="w-full text-left px-3 py-2 rounded-lg text-sm text-gray-700
              hover:bg-gray-100 transition-colors"
            >
              Przejdź do nowego dokumentu
            </button>
            <button
              type="button"
              onClick={() => scrollToSection("lista-dokumentow")}
              className="w-full text-left px-3 py-2 rounded-lg text-sm text-gray-700
              hover:bg-gray-100 transition-colors"
            >
              Przejdź do listy dokumentów
            </button>
            <button
              type="button"
              onClick={() => {
                setIsMenuOpen(false);
                router.reload();
              }}
              className="w-full text-left px-3 py-2 rounded-lg text-sm text-gray-700
              hover:bg-gray-100 transition-colors"
            >
              Odśwież aplikację
            </button>
          </div>
        )}
      </div>

      <button
        type="button"
        onClick={() => router.push("/")}
        className="hidden md:inline-flex items-center ml-2 text-gray-700
        hover:text-gray-900 transition-colors"
      >
        <Icon name="description" size="5xl" color="blue" />
        <span className="ml-2 text-2xl font-semibold tracking-tight">
          Dokumenty
        </span>
      </button>
    </div>
  );
};

export default HeaderLeft;
