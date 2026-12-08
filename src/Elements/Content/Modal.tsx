import { useEffect, useRef } from "react";
import type { PropsWithChildren } from "react";
import "./Modal.css";

type ModalProps = {
    title: string,
    onClosePress: () => void,
    hidden: boolean,
};

export function Modal(props: PropsWithChildren & ModalProps) {
    const dialogRef = useRef<HTMLDialogElement>(null);
    const titleRef = useRef<HTMLHeadingElement>(null);

    useEffect(() => {
        const dialog = dialogRef.current;
        if (!dialog) return;

        if (props.hidden) {
            if (dialog.open) dialog.close();
        } else if (!dialog.open) {
            dialog.showModal();
            titleRef.current?.focus();
        }
    }, [props.hidden]);

    return (
        <dialog
            ref={dialogRef}
            className="Modal"
            onCancel={(e) => {
                // Escape key would close the native dialog and desync `hidden`;
                // route it through the controlled close callback instead.
                e.preventDefault();
                props.onClosePress();
            }}
            onClick={(e) => {
                // A click on the ::backdrop is dispatched with the dialog itself
                // as the target (clicks inside the content hit child elements).
                if (e.target === e.currentTarget) {
                    props.onClosePress();
                }
            }}
        >
            <div className="ModalBody">
                <h1 className="ModalTitle" ref={titleRef} tabIndex={-1}>{props.title}</h1>
                {props.children}
            </div>
            <button
                type="button"
                onClick={props.onClosePress}
                className="ModalCloseButton"
            >
                ✕
            </button>
        </dialog>
    );
}