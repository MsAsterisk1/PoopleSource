import React, { useState, useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { useFloating, offset, shift, autoUpdate, arrow } from '@floating-ui/react';
import './Tooltip.css';

export type TooltipVariant = 'info' | 'error' | 'success';

interface TooltipProps {
    anchorRef: React.RefObject<HTMLElement | null>;
    isVisible: boolean;
    content: string;
    variant?: TooltipVariant;
}

export default function Tooltip({ anchorRef, isVisible, content, variant = 'info' }: TooltipProps) {
    const arrowRef = useRef<HTMLDivElement>(null);

    const { refs, floatingStyles, middlewareData, placement } = useFloating({
        placement: 'bottom',
        whileElementsMounted: autoUpdate,
        middleware: [
            offset(12),
            shift({ padding: 12 }),
            arrow({ element: arrowRef }),
        ],
    });

    useEffect(() => {
        if (anchorRef.current) {
            refs.setReference(anchorRef.current);
        }
    }, [anchorRef, refs]);

    // --- FADE ANIMATION & STATE LOCKING ---
    const [renderTooltip, setRenderTooltip] = useState(false);
    const [isFadedIn, setIsFadedIn] = useState(false);

    // Lock the variant in state so it doesn't revert to 'info' during fade-out
    const [activeVariant, setActiveVariant] = useState<TooltipVariant>(variant);
    const lastContentRef = useRef(content);

    useEffect(() => {
        if (isVisible) {
            // Update the locked variant and content ONLY when it becomes visible
            setActiveVariant(variant);
            lastContentRef.current = content;

            setRenderTooltip(true);
            const timer = setTimeout(() => setIsFadedIn(true), 10);
            return () => clearTimeout(timer);
        } else {
            // When hiding, do NOT update activeVariant. Let it keep the old color.
            setIsFadedIn(false);
            const timer = setTimeout(() => setRenderTooltip(false), 250);
            return () => clearTimeout(timer);
        }
    }, [isVisible, content, variant]);

    if (!renderTooltip) return null;

    const { x: arrowX, y: arrowY } = middlewareData.arrow || {};

    const staticSide = {
        top: 'bottom',
        right: 'left',
        bottom: 'top',
        left: 'right',
    }[placement.split('-')[0]] as 'top' | 'bottom' | 'left' | 'right';

    const arrowStyle: React.CSSProperties = {
        left: arrowX != null ? `${arrowX}px` : '',
        top: arrowY != null ? `${arrowY}px` : '',
        right: '',
        bottom: '',
        [staticSide]: '-5px',
    };

    if (staticSide === 'top') {
        arrowStyle.borderTop = '1px solid var(--tooltip-border)';
        arrowStyle.borderLeft = '1px solid var(--tooltip-border)';
    } else if (staticSide === 'bottom') {
        arrowStyle.borderBottom = '1px solid var(--tooltip-border)';
        arrowStyle.borderRight = '1px solid var(--tooltip-border)';
    } else if (staticSide === 'left') {
        arrowStyle.borderTop = '1px solid var(--tooltip-border)';
        arrowStyle.borderRight = '1px solid var(--tooltip-border)';
    } else if (staticSide === 'right') {
        arrowStyle.borderBottom = '1px solid var(--tooltip-border)';
        arrowStyle.borderLeft = '1px solid var(--tooltip-border)';
    }

    const tooltipElement = (
        <div
            ref={refs.setFloating}
            // USE activeVariant HERE
            className={`tooltip tooltip-${activeVariant} ${isFadedIn ? 'visible' : ''}`}
            style={floatingStyles}
        >
            <div
                ref={arrowRef}
                className="tooltip-arrow"
                style={arrowStyle}
            />
            {lastContentRef.current}
        </div>
    );

    return createPortal(tooltipElement, document.body);
}