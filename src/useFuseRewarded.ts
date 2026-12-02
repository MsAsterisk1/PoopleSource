// useFuseRewarded.ts
import { useState, useEffect, useCallback, useRef } from 'react'; // Added useRef
import type {
    RewardPayload,
    RewardedReadyCallback,
    RewardedGrantedCallback,
    RewardedClosedCallback,
    RewardedEmptyCallback,
    RewardedUnsupportedCallback,
} from './types/fusetag';

interface UseFuseRewardedOptions {
    zoneCode: string;
}

export function useFuseRewarded({ zoneCode }: UseFuseRewardedOptions) {
    const [adReady, setAdReady] = useState(false);
    const [reward, setReward] = useState<RewardPayload | null>(null);
    const [error, setError] = useState<string | null>(null);
    const [isAdBlocked, setIsAdBlocked] = useState(false);
    const [isAdPlaying, setIsAdPlaying] = useState(false);

    // Synchronous lock to prevent double-clicks/race conditions
    const isPlayingRef = useRef(false);

    useEffect(() => {
        const fusetag = window.fusetag;
        if (!fusetag) {
            setError('Fuse tag is not initialized.');
            return;
        }

        const initializeRewarded = () => {
            const onReady: RewardedReadyCallback = (firedZone) => {
                if (firedZone !== zoneCode) return;
                setAdReady(true);
                setError(null);
                setIsAdBlocked(false);
            };

            const onGranted: RewardedGrantedCallback = (firedZone, payload) => {
                if (firedZone !== zoneCode) return;
                setReward(payload);
                setAdReady(false);
            };

            const onClosed: RewardedClosedCallback = (firedZone) => {
                if (firedZone !== zoneCode) return;
                setAdReady(false);
                setIsAdPlaying(false);
                isPlayingRef.current = false; // Release the lock
                fusetag.que.push(() => fusetag.registerRewarded(zoneCode));
            };

            const onEmpty: RewardedEmptyCallback = (firedZone) => {
                if (firedZone !== zoneCode) return;
                setAdReady(false);
                setIsAdPlaying(false);
                isPlayingRef.current = false;
                setError('Failed to load ad.');
            };

            const onUnsupported: RewardedUnsupportedCallback = (firedZone) => {
                if (firedZone !== zoneCode) return;
                setAdReady(false);
                setIsAdPlaying(false);
                isPlayingRef.current = false;
                setError('Rewarded ads are not supported.');
            };

            fusetag.onRewardedReady(onReady);
            fusetag.onRewardedGranted(onGranted);
            fusetag.onRewardedClosed(onClosed);
            fusetag.onRewardedEmpty(onEmpty);
            fusetag.onRewardedUnsupported(onUnsupported);

            fusetag.registerRewarded(zoneCode);
        };

        fusetag.que.push(initializeRewarded);
    }, [zoneCode]);

    useEffect(() => {
        if (adReady || error) {
            setIsAdBlocked(false);
            return;
        }

        const timer = setTimeout(() => {
            if (!adReady) setIsAdBlocked(true);
        }, 5000);

        return () => clearTimeout(timer);
    }, [adReady, error]);

    const showRewardedAd = useCallback((): void => {
        const fusetag = window.fusetag;
        if (!fusetag) {
            setError('Fuse tag is not initialized.');
            return;
        }

        // The lock prevents multiple calls in the same tick
        if (!adReady || isPlayingRef.current) return;

        isPlayingRef.current = true; // Engage the lock instantly
        setReward(null);
        setIsAdPlaying(true);

        fusetag.que.push(() => {
            fusetag.displayRewarded();
        });
    }, [adReady]);

    return { adReady, reward, error, isAdBlocked, isAdPlaying, showRewardedAd };
}