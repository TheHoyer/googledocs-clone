import { useEffect } from "react";

interface ModalProps {
  active: boolean;
  onClose: () => void;
  Body: JSX.Element;
  Footer: JSX.Element;
}

const Modal: React.FC<ModalProps> = ({ active, onClose, Body, Footer }) => {
  useEffect(() => {
    if (!active) {
      return;
    }

    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        onClose();
      }
    };

    window.addEventListener("keydown", handleEscape);

    return () => {
      window.removeEventListener("keydown", handleEscape);
    };
  }, [active, onClose]);

  if (!active) {
    return null;
  }

  return (
    <div
      className="fixed inset-0 z-[100] bg-black/40 flex items-center
      justify-center p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md rounded-xl bg-white shadow-xl"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="p-5">{Body}</div>
        <div className="border-t border-gray-100 px-4 py-3 flex justify-end gap-2">
          {Footer}
        </div>
      </div>
    </div>
  );
};

export default Modal;
