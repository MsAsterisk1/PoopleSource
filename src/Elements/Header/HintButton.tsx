import React, { useState, useEffect, useRef } from 'react';
import type { ReactNode } from 'react';
import { useFuseRewarded } from './../../useFuseRewarded';
import {getHints, getHintsUsed, setHints, setHintsUsed} from "../../localStorageUtils.ts";
import './HintButton.css';

import LightbulbIcon from './icons/lightbulb.svg?react';
import ClapperboardIcon from './icons/clapperboard.svg?react';
import Tooltip, {type TooltipVariant} from "../Tooltip/Tooltip.tsx";
import {trackEarnedHintAd, trackUsedHint} from "../../eventUtils.ts";
import {daysSinceEpoch} from "../../timeUtils.ts";

const TEXTS = {
    ariaLabel: "Use Hint",
    tooltipLoading: "Loading ad...",
    tooltipAdBlocked: "Failed to load ad. Do you have an adblocker?",
    tooltipFallbackError: "Failed to load ad.",
    tooltipWaitForGuess: "Enter a guess before using another hint!",
    tooltipReward: "Reward granted!",
};

interface HintButtonProps {
    disableHint: boolean;
    isGameWon: boolean;
    revealHint: () => void;
}

export default function HintButton({ disableHint, isGameWon, revealHint }: HintButtonProps) {
    const [bankedHints, setBankedHints] = useState(0);
    const { adReady, reward, error, isAdBlocked, isAdPlaying, showRewardedAd } = useFuseRewarded({
        zoneCode: "rewarded"
    });

    const [showLoadingTooltip, setShowLoadingTooltip] = useState(false);
    const [showErrorTooltip, setShowErrorTooltip] = useState(false);
    const [showWaitTooltip, setShowWaitTooltip] = useState(false);
    const [showRewardTooltip, setShowRewardTooltip] = useState(false);
    const [pendingAdRequest, setPendingAdRequest] = useState(false);

    // wait to show the reward tooltip until the ad is closed, so the player will actually see it
    const [pendingRewardTooltip, setPendingRewardTooltip] = useState(false);

    const loadingTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
    const buttonRef = useRef<HTMLButtonElement>(null);

    const isActionLockedRef = useRef(false);
    const actionLockTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
    const processedRewardRef = useRef<typeof reward>(null);

    useEffect(() => {
        setBankedHints(Math.max(getHints(), 0))
    }, [isGameWon]);

    useEffect(() => {
        if (reward && processedRewardRef.current !== reward) {
            processedRewardRef.current = reward;
            setBankedHints((prev) => {
                const nextHints = prev + 1;
                setHints(nextHints);
                return nextHints;
            });

            trackEarnedHintAd()

            setPendingRewardTooltip(true)
        }
    }, [reward]);

    useEffect(() => {
        // If we have a pending reward AND the ad is no longer playing
        if (pendingRewardTooltip && !isAdPlaying) {
            setShowRewardTooltip(true);
            setPendingRewardTooltip(false);
        }
    }, [pendingRewardTooltip, isAdPlaying]);

    // Clear the "wait for guess" tooltip if the disableHint flag drops
    useEffect(() => {
        if (!disableHint) setShowWaitTooltip(false);
    }, [disableHint]);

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
        if ((isAdBlocked || error) && pendingAdRequest) {
            setPendingAdRequest(false);
            setShowLoadingTooltip(false);
            setShowErrorTooltip(true);
            if (loadingTimerRef.current) clearTimeout(loadingTimerRef.current);
        }
    }, [isAdBlocked, error, pendingAdRequest]);

    // Auto-hide tooltips
    useEffect(() => {
        if (showErrorTooltip || showWaitTooltip || showRewardTooltip) {
            const timer = setTimeout(() => {
                setShowErrorTooltip(false);
                setShowWaitTooltip(false);
                setShowRewardTooltip(false);
            }, 4000);
            return () => clearTimeout(timer);
        }
    }, [showErrorTooltip, showRewardTooltip, showWaitTooltip]);

    useEffect(() => {
        return () => {
            if (loadingTimerRef.current) clearTimeout(loadingTimerRef.current);
            if (actionLockTimeoutRef.current) clearTimeout(actionLockTimeoutRef.current);
        };
    }, []);

    const handleAction = (e: React.MouseEvent<HTMLButtonElement>) => {
        if (isActionLockedRef.current) return;

        isActionLockedRef.current = true;
        if (actionLockTimeoutRef.current) clearTimeout(actionLockTimeoutRef.current);
        actionLockTimeoutRef.current = setTimeout(() => {
            isActionLockedRef.current = false;
        }, 500);

        // If they have hints but need to guess first
        if (disableHint && bankedHints > 0) {
            setShowWaitTooltip(true);
            setShowLoadingTooltip(false);
            setShowErrorTooltip(false);
            setShowRewardTooltip(false);
            e.currentTarget.blur();
            return;
        }

        // Standard flow
        if (bankedHints > 0) {
            setBankedHints((prev) => {
                const nextHints = prev - 1;
                setHints(nextHints);
                return nextHints;
            });
            trackUsedHint(daysSinceEpoch())
            setHintsUsed(getHintsUsed() + 1)
            revealHint();
        } else if (adReady) {
            showRewardedAd();
        } else {
            setShowLoadingTooltip(true);
            setShowErrorTooltip(false);
            setPendingAdRequest(true);

            showRewardedAd();

            if (loadingTimerRef.current) clearTimeout(loadingTimerRef.current);
            loadingTimerRef.current = setTimeout(() => {
                setShowLoadingTooltip(false);
            }, 3000);
        }

        e.currentTarget.blur();
    };

    // 🔑 If the game is won, we disable the button natively
    const isDisabled = isAdPlaying || (isGameWon && bankedHints > 0);

    let tooltipMessage = "";
    let tooltipVariant: TooltipVariant = 'info';
    let isTooltipVisible = false;

    if (showWaitTooltip) {
        tooltipMessage = TEXTS.tooltipWaitForGuess;
        tooltipVariant = 'info';
        isTooltipVisible = true;
    } else if (showErrorTooltip) {
        tooltipMessage = error ?? (isAdBlocked ? TEXTS.tooltipAdBlocked : TEXTS.tooltipFallbackError);
        tooltipVariant = 'error';
        isTooltipVisible = true;
    } else if (showLoadingTooltip) {
        tooltipMessage = TEXTS.tooltipLoading;
        tooltipVariant = 'info';
        isTooltipVisible = true;
    } else if (showRewardTooltip) {
        tooltipMessage = TEXTS.tooltipReward;
        tooltipVariant = 'success';
        isTooltipVisible = true;
    }

    // --- BADGE LOGIC ---
    let badgeContent: ReactNode;
    let badgeClass = "";

    if (bankedHints > 0) {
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

    // --- NEW BUTTON CLASS LOGIC ---
    let buttonClass = "";

    if (isGameWon) {
        // If won: Blue if no hints, Grey-Green if they have hints
        buttonClass = bankedHints > 0 ? 'won-disabled-free' : 'available-ad';
    } else if (isAdPlaying) {
        // Standard grey disabled state for when an ad is actively playing
        buttonClass = 'disabled';
    } else if (bankedHints > 0) {
        // Normal active green state
        buttonClass = 'available-free';
    } else {
        // Normal active blue state
        buttonClass = 'available-ad';
    }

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