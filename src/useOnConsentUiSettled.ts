import { useEffect, useRef } from 'react';

interface TCData {
    listenerId: number;
    eventStatus: 'tcloaded' | 'cmpuishown' | 'useractioncomplete';
    cmpStatus: 'stub' | 'loading' | 'loaded' | 'error';
    gdprApplies?: boolean;
}

interface GPPPingData {
    gppVersion: string;
    cmpStatus: 'stub' | 'loading' | 'loaded' | 'error';
    cmpDisplayStatus: 'visible' | 'hidden' | 'disabled';
    signalStatus: 'not ready' | 'ready';
    supportedAPIs: string[];
    cmpId: number;
    sectionList: number[];
    applicableSections: number[];
    gppString: string;
}

interface GPPEvent {
    listenerId: number;
    eventName: 'signalStatus' | 'cmpDisplayStatus' | 'sectionChange';
    data: unknown;
    pingData?: GPPPingData;
}

declare global {
    interface Window {
        __tcfapi?: (
            command: string,
            version: number,
            callback: (data: TCData, success: boolean) => void,
            parameter?: unknown
        ) => void;
        __gpp?: (
            command: string,
            callback: (data: GPPEvent, success: boolean) => void,
            parameter?: unknown
        ) => void;
    }
}

interface UseOnConsentUiSettledOptions {
    /** Fallback ms if CMP fails to load or is blocked by an ad-blocker (default: 3000ms) */
    fallbackTimeoutMs?: number;
}

export function useOnConsentUiSettled(
    onSettled: () => void,
    options: UseOnConsentUiSettledOptions = {}
): void {
    const { fallbackTimeoutMs = 3000 } = options;
    const onSettledRef = useRef(onSettled);
    onSettledRef.current = onSettled;

    useEffect(() => {
        if (typeof window === 'undefined') return;

        let hasSettled = false;
        let tcfListenerId: number | null = null;
        let gppListenerId: number | null = null;
        let isBannerVisible = false;

        // Track applicability of each framework once loaded
        let tcfResolved = typeof window.__tcfapi !== 'function';
        let gppResolved = typeof window.__gpp !== 'function';
        let gdprApplies = false;
        let gppApplies = false;

        const triggerSettled = () => {
            if (hasSettled) return;
            hasSettled = true;
            window.clearTimeout(fallbackTimer);
            onSettledRef.current();
        };

        const checkIfNeitherApplies = () => {
            // Only settle for "no banner" once BOTH frameworks confirm they don't apply
            if (tcfResolved && gppResolved && !gdprApplies && !gppApplies && !isBannerVisible) {
                triggerSettled();
            }
        };

        // Fallback: if CMP script is blocked or missing, don't leave the app stuck waiting
        const fallbackTimer = window.setTimeout(() => {
            if (!isBannerVisible) {
                triggerSettled();
            }
        }, fallbackTimeoutMs);

        // 1. TCF v2 (GDPR / Europe)
        if (typeof window.__tcfapi === 'function') {
            window.__tcfapi('addEventListener', 2, (tcData, success) => {
                if (!success || !tcData) return;
                tcfListenerId = tcData.listenerId;
                tcfResolved = true;
                gdprApplies = Boolean(tcData.gdprApplies);

                if (tcData.eventStatus === 'cmpuishown') {
                    isBannerVisible = true;
                    window.clearTimeout(fallbackTimer);
                } else if (tcData.eventStatus === 'useractioncomplete') {
                    isBannerVisible = false;
                    triggerSettled();
                } else if (tcData.eventStatus === 'tcloaded') {
                    if (gdprApplies) {
                        // Returning German/EU user with saved consent -> no banner served
                        isBannerVisible = false;
                        triggerSettled();
                    } else {
                        // Outside GDPR -> wait for GPP check before settling
                        checkIfNeitherApplies();
                    }
                }
            });
        }

        // 2. GPP (US States / MSPA)
        if (typeof window.__gpp === 'function') {
            window.__gpp('addEventListener', (evt, success) => {
                if (!success || !evt) return;
                gppListenerId = evt.listenerId;

                const sections = evt.pingData?.applicableSections ?? [];
                // Valid GPP sections have positive IDs (-1 or 0 means GPP does not apply)
                gppApplies = sections.some((id) => id > 0);

                if (evt.pingData?.signalStatus === 'ready') {
                    gppResolved = true;
                }

                // Ignore GPP display events if GPP does not apply (e.g., Germany VPN)
                if (!gppApplies) {
                    if (gppResolved) {
                        checkIfNeitherApplies();
                    }
                    return;
                }

                if (evt.eventName === 'cmpDisplayStatus') {
                    if (evt.data === 'visible') {
                        isBannerVisible = true;
                        window.clearTimeout(fallbackTimer);
                    } else if (evt.data === 'hidden') {
                        isBannerVisible = false;
                        triggerSettled();
                    }
                }
            });
        }

        if (tcfResolved && gppResolved) {
            triggerSettled();
        }

        return () => {
            window.clearTimeout(fallbackTimer);
            if (tcfListenerId !== null && typeof window.__tcfapi === 'function') {
                window.__tcfapi('removeEventListener', 2, () => {}, tcfListenerId);
            }
            if (gppListenerId !== null && typeof window.__gpp === 'function') {
                window.__gpp('removeEventListener', () => {}, gppListenerId);
            }
        };
    }, [fallbackTimeoutMs]);
}
