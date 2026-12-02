import React, { useState, useEffect, useRef } from 'react';
import type { ReactNode } from 'react';
import { useFuseRewarded } from './../../useFuseRewarded';
import { getHints, setHints } from "../../localStorageUtils.ts";
import './HintButton.css';

import LightbulbIcon from './icons/lightbulb.svg?react';
import ClapperboardIcon from './icons/clapperboard.svg?react';
import Tooltip from "../Tooltip/Tooltip.tsx";

const TEXTS = {
    ariaLabel: "Use Hint",
    tooltipLoading: "Loading ad...",
    tooltipAdBlocked: "Failed to load ad. Try disabling your adblocker.",
    tooltipFallbackError: "Ad temporarily unavailable.",
};

interface HintButtonProps {
    zoneCode: string;
    disableHint: boolean;
    revealHint: () => void;
}

export default function HintButton({ zoneCode, disableHint, revealHint }: HintButtonProps) {
    const [bankedHints, setBankedHints] = useState(Math.max(Math.min(getHints() ?? 3, 3), 0));
    const { adReady, reward, error, isAdBlocked, isAdPlaying, showRewardedAd } = useFuseRewarded({ zoneCode });

    const [showLoadingTooltip, setShowLoadingTooltip] = useState(false);
    const [showErrorTooltip, setShowErrorTooltip] = useState(false);
    const [pendingAdRequest, setPendingAdRequest] = useState(false);
    const loadingTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

    // 1. Create a ref to anchor the tooltip
    const buttonRef = useRef<HTMLButtonElement>(null);

    // --- NEW: COOLDOWN LOCK REFS ---
    const isActionLockedRef = useRef(false);
    const actionLockTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

    const revealHintRef = useRef(revealHint);
    useEffect(() => {
        revealHintRef.current = revealHint;
    }, [revealHint]);

    useEffect(() => {
        if (reward) revealHintRef.current();
    }, [reward]);

    useEffect(() => {
        if (adReady) {
            setShowErrorTooltip(false);
            if (showLoadingTooltip) {
                setShowLoadingTooltip(false);
                if (loadingTimerRef.current) clearTimeout(loadingTimerRef.current);
            }
            if (pendingAdRequest) {
                setPendingAdRequest(false);
                showRewardedAd();
            }
        }
    }, [adReady, showLoadingTooltip, pendingAdRequest, showRewardedAd]);

    useEffect(() => {
        if (isAdBlocked || error) {
            if (pendingAdRequest) {
                setPendingAdRequest(false);
                setShowLoadingTooltip(false);
                setShowErrorTooltip(true);
                if (loadingTimerRef.current) clearTimeout(loadingTimerRef.current);
            }
        }
    }, [isAdBlocked, error, pendingAdRequest]);

    useEffect(() => {
        if (showErrorTooltip) {
            const timer = setTimeout(() => setShowErrorTooltip(false), 4000);
            return () => clearTimeout(timer);
        }
    }, [showErrorTooltip]);

    useEffect(() => {
        return () => {
            if (loadingTimerRef.current) clearTimeout(loadingTimerRef.current);
            if (actionLockTimeoutRef.current) clearTimeout(actionLockTimeoutRef.current); // Cleanup lock timer
        };
    }, []);

    const handleAction = (e: React.MouseEvent<HTMLButtonElement>) => {
        // 1. CHECK THE LOCK: If locked, exit immediately to prevent double-spending
        if (isActionLockedRef.current) return;

        // 2. ENGAGE THE LOCK
        isActionLockedRef.current = true;

        // 3. RELEASE THE LOCK after 500ms
        if (actionLockTimeoutRef.current) clearTimeout(actionLockTimeoutRef.current);
        actionLockTimeoutRef.current = setTimeout(() => {
            isActionLockedRef.current = false;
        }, 500);

        // 4. Execute logic
        if (bankedHints > 0) {
            setHints(bankedHints - 1);
            setBankedHints((prev) => prev - 1);
            revealHint();
        } else if (adReady) {
            showRewardedAd();
        } else if (isAdBlocked || error) {
            setShowErrorTooltip(true);
            setShowLoadingTooltip(false);
            setPendingAdRequest(false);
        } else {
            setShowLoadingTooltip(true);
            setShowErrorTooltip(false);
            setPendingAdRequest(true);
            if (loadingTimerRef.current) clearTimeout(loadingTimerRef.current);
            loadingTimerRef.current = setTimeout(() => {
                setShowLoadingTooltip(false);
            }, 3000);
        }

        // 5. BLUR THE BUTTON
        // This removes lingering focus so a subsequent Enter press does nothing.
        e.currentTarget.blur();
    };

    // const isDisabled =
    //     disableHint ||
    //     isAdPlaying ||
    //     bankedHints <= 0

    let isDisabled = true;
    if (disableHint) isDisabled = true;
    else if (isAdPlaying) isDisabled = true;
    else if (bankedHints > 0) isDisabled = false;
    else isDisabled = false;

    // 2. Determine tooltip content and variant
    let tooltipMessage = "";
    let tooltipVariant: 'info' | 'error' = 'info';
    let isTooltipVisible = false;

    if (showErrorTooltip) {
        tooltipMessage = isAdBlocked ? TEXTS.tooltipAdBlocked : (error || TEXTS.tooltipFallbackError);
        tooltipVariant = 'error';
        isTooltipVisible = true;
    } else if (showLoadingTooltip) {
        tooltipMessage = TEXTS.tooltipLoading;
        tooltipVariant = 'info';
        isTooltipVisible = true;
    }

    // --- BADGE LOGIC ---
    let badgeContent: ReactNode;
    let badgeClass = "";

    if (disableHint) {
        badgeContent = null;
    } else if (bankedHints > 0) {
        badgeContent = bankedHints;
        badgeClass = "badge-free";
    } else if (isAdPlaying) {
        badgeContent = '...';
        badgeClass = "badge-playing";
    } else if (showErrorTooltip || ((isAdBlocked || error) && pendingAdRequest)) {
        badgeContent = '!';
        badgeClass = "badge-error";
    } else {
        badgeContent = <ClapperboardIcon width="85%" height="85%" />;
        badgeClass = "badge-ad";
    }

    const buttonClass = isDisabled ? 'disabled' : bankedHints > 0 ? 'available-free' : 'available-ad';

    return (
        <div id="hint-wrapper">
            <button
                ref={buttonRef}
                onClick={handleAction}
                disabled={isDisabled}
                aria-label={TEXTS.ariaLabel}
                className={buttonClass}
                id="hint-button"
            >
                <LightbulbIcon id="hint-icon" />
                {badgeContent && (
                    <div id="hint-badge" className={badgeClass}>
                        {badgeContent}
                    </div>
                )}
            </button>

            <Tooltip
                anchorRef={buttonRef}
                isVisible={isTooltipVisible}
                content={tooltipMessage}
                variant={tooltipVariant}
            />
        </div>
    );
}