import { useEffect, useRef } from "react";

export default function Modal({ title, onClose, busy = false, children }) {
    const ref = useRef(null);

    useEffect(() => {
        const dialog = ref.current;
        if (!dialog.open) dialog.showModal();
        return () => {
            if (dialog.open) dialog.close();
        };
    }, []);

    function handleCancel(event) {
        event.preventDefault();
        if (!busy) onClose();
    }

    return (
        <dialog ref={ref} className="modal" onCancel={handleCancel} aria-labelledby="modal-title">
            <div className="modal-heading">
                <h2 id="modal-title">{title}</h2>
                <button type="button" className="close-button" aria-label="Close dialog"
                    onClick={onClose} disabled={busy}>×</button>
            </div>
            <div className="modal-body">{children}</div>
        </dialog>
    );
}
