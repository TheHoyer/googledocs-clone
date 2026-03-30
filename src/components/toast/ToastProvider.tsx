import Icon from "@component/icon/Icon";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";

type ToastType = "success" | "info" | "warning" | "error";

interface ToastPayload {
  message: string;
  type?: ToastType;
  durationMs?: number;
  actionLabel?: string;
  onAction?: () => void;
}

interface ToastItem extends Required<Pick<ToastPayload, "message" | "type" | "durationMs">> {
  id: string;
  actionLabel?: string;
  onAction?: () => void;
}

interface ToastContextValue {
  showToast: (payload: ToastPayload) => void;
}

const ToastContext = createContext<ToastContextValue | null>(null);

const createToastId = () => {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return crypto.randomUUID();
  }

  return `toast_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`;
};

const getTypeStyles = (type: ToastType) => {
  if (type === "success") {
    return {
      wrapper: "border-emerald-200 bg-emerald-50",
      icon: "check_circle",
      iconColor: "text-emerald-600",
      action: "text-emerald-700 hover:bg-emerald-100",
    };
  }

  if (type === "warning") {
    return {
      wrapper: "border-amber-200 bg-amber-50",
      icon: "warning",
      iconColor: "text-amber-600",
      action: "text-amber-700 hover:bg-amber-100",
    };
  }

  if (type === "error") {
    return {
      wrapper: "border-rose-200 bg-rose-50",
      icon: "error",
      iconColor: "text-rose-600",
      action: "text-rose-700 hover:bg-rose-100",
    };
  }

  return {
    wrapper: "border-sky-200 bg-sky-50",
    icon: "info",
    iconColor: "text-sky-600",
    action: "text-sky-700 hover:bg-sky-100",
  };
};

export const ToastProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const timeoutMapRef = useRef<Map<string, number>>(new Map());

  const dismissToast = useCallback((id: string) => {
    setToasts((prevToasts) => prevToasts.filter((toast) => toast.id !== id));

    const timeoutId = timeoutMapRef.current.get(id);

    if (timeoutId) {
      window.clearTimeout(timeoutId);
      timeoutMapRef.current.delete(id);
    }
  }, []);

  const showToast = useCallback(
    (payload: ToastPayload) => {
      const nextToast: ToastItem = {
        id: createToastId(),
        message: payload.message,
        type: payload.type || "info",
        durationMs: payload.durationMs || 4200,
        actionLabel: payload.actionLabel,
        onAction: payload.onAction,
      };

      setToasts((prevToasts) => [...prevToasts, nextToast]);

      if (typeof window !== "undefined") {
        const timeoutId = window.setTimeout(() => {
          dismissToast(nextToast.id);
        }, nextToast.durationMs);

        timeoutMapRef.current.set(nextToast.id, timeoutId);
      }
    },
    [dismissToast]
  );

  useEffect(() => {
    const timeoutMap = timeoutMapRef.current;

    return () => {
      timeoutMap.forEach((timeoutId) => {
        window.clearTimeout(timeoutId);
      });

      timeoutMap.clear();
    };
  }, []);

  const contextValue = useMemo(
    () => ({
      showToast,
    }),
    [showToast]
  );

  return (
    <ToastContext.Provider value={contextValue}>
      {children}
      <div
        className="fixed right-4 bottom-4 z-[120] flex w-[calc(100vw-2rem)]
        max-w-sm flex-col gap-3 pointer-events-none"
      >
        {toasts.map((toast) => {
          const styles = getTypeStyles(toast.type);

          return (
            <div
              key={toast.id}
              className={`pointer-events-auto rounded-xl border p-3 shadow-lg
              transition-all ${styles.wrapper}`}
            >
              <div className="flex items-start gap-2">
                <span
                  className={`material-icons leading-none text-base mt-0.5
                  ${styles.iconColor}`}
                >
                  {styles.icon}
                </span>
                <p className="flex-grow text-sm text-gray-800">{toast.message}</p>
                <button
                  type="button"
                  className="rounded-md p-1 text-gray-500 hover:bg-white/80 hover:text-gray-700"
                  onClick={() => dismissToast(toast.id)}
                  aria-label="Zamknij powiadomienie"
                  title="Zamknij"
                >
                  <Icon name="close" size="md" />
                </button>
              </div>

              {toast.actionLabel && toast.onAction && (
                <div className="mt-2 flex justify-end">
                  <button
                    type="button"
                    className={`rounded-md px-2 py-1 text-xs font-semibold
                    transition-colors ${styles.action}`}
                    onClick={() => {
                      toast.onAction?.();
                      dismissToast(toast.id);
                    }}
                  >
                    {toast.actionLabel}
                  </button>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </ToastContext.Provider>
  );
};

export const useToast = (): ToastContextValue => {
  const context = useContext(ToastContext);

  if (!context) {
    throw new Error("useToast must be used inside ToastProvider");
  }

  return context;
};
