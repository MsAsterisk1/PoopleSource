import { useState, useEffect, useCallback, useRef } from 'react';
import type {
    RewardPayload,
    RewardedReadyCallback,
    RewardedGrantedCallback,
    RewardedClosedCallback,
    RewardedEmptyCallback,
    RewardedUnsupportedCallback,
    RewardedVideoCompletedCallback,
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

    const [attemptId, setAttemptId] = useState(0);

    const isPlayingRef = useRef(false);

    useEffect(() => {
        const fusetag = window.fusetag;
        if (!fusetag) {
            setError('Fuse tag is not initialized.');
            return;
        }

        const initializeRewarded = () => {
            const onReady: RewardedReadyCallback = (firedZone) => {
                console.error('[Fuse] onReady');
                if (firedZone !== zoneCode || isPlayingRef.current) return;
                setAdReady(true);
                setError(null);
                setIsAdBlocked(false);
            };

            const onGranted: RewardedGrantedCallback = (firedZone, payload) => {
                console.error('[Fuse] onGranted');
                if (firedZone !== zoneCode) return;
                setReward(payload);
                setAdReady(false);
            };

            const onVideoCompleted: RewardedVideoCompletedCallback = (firedZone) => {
                console.error('[Fuse] onVideoCompleted');
                if (firedZone !== zoneCode) return;
            };

            const onClosed: RewardedClosedCallback = (firedZone) => {
                console.error('[Fuse] onClosed');
                if (firedZone !== zoneCode) return;
                setAdReady(false);
                setIsAdPlaying(false);
                isPlayingRef.current = false;

                if (fusetag.que) fusetag.que.push(() => fusetag.registerRewarded(zoneCode));
                else fusetag.registerRewarded(zoneCode);
            };

            const onEmpty: RewardedEmptyCallback = (firedZone) => {
                console.error('[Fuse] onEmpty');
                if (firedZone !== zoneCode) return;
                setAdReady(false);
                setIsAdPlaying(false);
                isPlayingRef.current = false;
                setError('Failed to load ad. Try refreshing the page.');
            };

            const onUnsupported: RewardedUnsupportedCallback = (firedZone) => {
                console.error('[Fuse] onUnsupported');
                if (firedZone !== zoneCode) return;
                setAdReady(false);
                setIsAdPlaying(false);
                isPlayingRef.current = false;
                setError('Rewarded ads are not supported.');
            };

            fusetag.onRewardedReady(onReady);
            fusetag.onRewardedGranted(onGranted);
            fusetag.onRewardedVideoCompleted(onVideoCompleted);
            fusetag.onRewardedClosed(onClosed);
            fusetag.onRewardedEmpty(onEmpty);
            fusetag.onRewardedUnsupported(onUnsupported);

            console.error('[Fuse] Calling registerRewarded');
            fusetag.registerRewarded(zoneCode);
        };

        fusetag.que.push(initializeRewarded)

    }, [zoneCode]);

    // Timeout effect
    useEffect(() => {
        // If the ad is ready OR currently playing, cancel the timer and clear blocks
        if (adReady || isAdPlaying) {
            setIsAdBlocked(false);
            return;
        }

        const timer = setTimeout(() => {
            // Release the locks so the UI doesn't get stuck
            isPlayingRef.current = false;

            // Only set adblocked if there isn't already a specific error
            if (!error) {
                setIsAdBlocked(true);
            }
        }, 5000);

        return () => clearTimeout(timer);
    }, [adReady, error, attemptId, isAdPlaying]);

    const showRewardedAd = useCallback((): void => {
        // reset adblock detection timeout when the user requests an ad
        setIsAdBlocked(false);
        setAttemptId(prev => prev + 1);

        const fusetag = window.fusetag;
        if (!fusetag) {
            setError('Fuse tag is not initialized.');
            return;
        }

        // Don't show an ad if one is already playing, there is an error, or the ad is not ready yet
        if (isPlayingRef.current || error || !adReady) return;

        isPlayingRef.current = true;
        setReward(null);
        setIsAdPlaying(true);
        setAdReady(false)

        fusetag.que.push(fusetag.displayRewarded);
    }, [adReady, error]);

    return { adReady, reward, error, isAdBlocked, isAdPlaying, showRewardedAd };
}