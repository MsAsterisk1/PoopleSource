// types/fusetag.d.ts

export interface RewardPayload {
    type: string;
    amount: number;
    [key: string]: unknown;
}

export type RewardedReadyCallback = (zoneCode: string) => void;
export type RewardedGrantedCallback = (zoneCode: string, payload: RewardPayload | null) => void;
export type RewardedVideoCompletedCallback = (zoneCode: string) => void;
export type RewardedClosedCallback = (zoneCode: string) => void;
export type RewardedEmptyCallback = (zoneCode: string) => void;
export type RewardedUnsupportedCallback = (zoneCode: string) => void;

export interface FuseTag {
    que: Array<() => void>;
    initialised?: boolean;

    // --- Core / Page Methods ---
    pageInit: (config?: Record<string, unknown>) => void;
    registerZone: (id: string) => void;
    registerAll: () => void;
    displayZone: (id: string) => void;
    activateZone: (id: string) => void;
    resetSlots: () => void;
    setTargeting: (key: string, value: string | string[] | number) => void;

    // --- Rewarded Ad Methods ---
    onRewardedReady: (callback: RewardedReadyCallback) => void;
    onRewardedGranted: (callback: RewardedGrantedCallback) => void;
    onRewardedVideoCompleted: (callback: RewardedVideoCompletedCallback) => void;
    onRewardedClosed: (callback: RewardedClosedCallback) => void;
    onRewardedEmpty: (callback: RewardedEmptyCallback) => void;
    onRewardedUnsupported: (callback: RewardedUnsupportedCallback) => void;
    registerRewarded: (zoneCode: string) => void;
    displayRewarded: () => void;
}

declare global {
    interface Window {
        fusetag?: FuseTag;
    }
}