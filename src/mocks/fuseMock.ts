// src/mocks/fuseMock.ts
import type { FuseTag, RewardPayload } from '../types/fusetag';

export function setupFuseMock() {
    if (!import.meta.env.DEV) return;

    console.log('🛠️ [Fuse Mock] Initializing mock rewarded ads...');

    const callbacks = {
        ready: [] as ((zone: string) => void)[],
        granted: [] as ((zone: string, payload: RewardPayload) => void)[],
        videoCompleted: [] as ((zone: string) => void)[],
        closed: [] as ((zone: string) => void)[],
        empty: [] as ((zone: string) => void)[],
        unsupported: [] as ((zone: string) => void)[],
    };

    // Keep track of the zone code that was registered
    let activeZoneCode = '';

    const mockFuseTag: FuseTag = {
        que: [],
        initialised: true,

        onRewardedReady: (cb) => callbacks.ready.push(cb),
        onRewardedGranted: (cb) => callbacks.granted.push(cb),
        onRewardedVideoCompleted: (cb) => callbacks.videoCompleted.push(cb),
        onRewardedClosed: (cb) => callbacks.closed.push(cb),
        onRewardedEmpty: (cb) => callbacks.empty.push(cb),
        onRewardedUnsupported: (cb) => callbacks.unsupported.push(cb),

        registerRewarded: (zoneCode: string) => {
            activeZoneCode = zoneCode; // Store the code dynamically
            console.log(`[Fuse Mock] Registering rewarded zone: ${activeZoneCode}`);

            const scenario = new URLSearchParams(window.location.search).get('mock');

            if (scenario === 'fail') return;

            if (scenario === 'empty') {
                setTimeout(() => callbacks.empty.forEach(cb => cb(activeZoneCode)), 500);
                return;
            }

            setTimeout(() => {
                console.log(`[Fuse Mock] Ad is ready`);
                callbacks.ready.forEach(cb => cb(activeZoneCode));
            }, 1000);
        },

        displayRewarded: () => {
            console.log(`[Fuse Mock] Displaying ad for ${activeZoneCode}...`);

            setTimeout(() => {
                callbacks.videoCompleted.forEach(cb => cb(activeZoneCode));

                const payload: RewardPayload = { amount: 1, type: 'hint' };
                console.log(`[Fuse Mock] Granting reward for ${activeZoneCode}`);
                callbacks.granted.forEach(cb => cb(activeZoneCode, payload));

                setTimeout(() => {
                    callbacks.closed.forEach(cb => cb(activeZoneCode));
                }, 500);
            }, 2000);
        },

        // --- Core / Page Methods (No-ops) ---
        registerZone: () => {},
        registerAll: () => {},
        pageInit: () => {},
        displayZone: () => {},
        activateZone: () => {},
        resetSlots: () => {},
        setTargeting: () => {},
    };

    mockFuseTag.que.push = (fn: () => void) => { fn(); return 0; };
    window.fusetag = mockFuseTag;
}