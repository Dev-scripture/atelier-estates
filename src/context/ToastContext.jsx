import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { Check, Info, X } from 'lucide-react';

const ToastContext = createContext(null);

export function ToastProvider({ children }) {
  const [toast, setToast] = useState(null);
  const timer = useRef(null);

  const dismiss = useCallback(() => {
    if (timer.current) window.clearTimeout(timer.current);
    setToast(null);
  }, []);

  const notify = useCallback(
    (message, type = 'success') => {
      if (timer.current) window.clearTimeout(timer.current);
      setToast({ message, type, id: Date.now() });
      timer.current = window.setTimeout(() => setToast(null), 5200);
    },
    [],
  );

  useEffect(() => () => timer.current && window.clearTimeout(timer.current), []);

  const value = useMemo(() => ({ notify }), [notify]);

  return (
    <ToastContext.Provider value={value}>
      {children}
      <div className="toast-viewport" aria-live="polite" aria-atomic="true">
        {toast ? (
          <div className={`toast toast-${toast.type}`} role="status">
            <span className="toast-icon">
              {toast.type === 'error' ? <Info size={16} /> : <Check size={16} />}
            </span>
            <p>{toast.message}</p>
            <button type="button" onClick={dismiss} aria-label="Dismiss notification">
              <X size={15} />
            </button>
          </div>
        ) : null}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast() {
  const context = useContext(ToastContext);
  if (!context) throw new Error('useToast must be used inside ToastProvider');
  return context;
}
