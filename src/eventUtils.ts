function trackEarnedHint() {
    trackEvent('earn_virtual_currency', {
        virtual_currency_name: 'Hints',
        value: 1
    })
}

export function trackEarnedHintAd() {
    trackEarnedHint()

    trackEvent('earn_hint_ad')
}

export function trackEarnedHintStreak() {
    trackEarnedHint()

    trackEvent('earn_hint_streak')
}

export function trackUsedHint(gameId: number) {
    trackEvent('spend_virtual_currency', {
        virtual_currency_name: 'Hints',
        value: 1,
        game_id: gameId,
    })
}

export function trackGameStart(gameId: number) {
    trackEvent('level_start', {
        level_name: gameId
    })
}

export function trackGameEnd(gameId: number, excessMoves: number, hintsUsed: number) {
    trackEvent('level_end', {
        level_name: gameId,
        excess_moves: excessMoves,
        hints_used: hintsUsed
    })
}

export function trackShare(gameId: number) {
    trackEvent('share', {
        item_id: gameId,
    })
}

const trackEvent = (eventName: string, parameters = {}) => {
    if (typeof window !== 'undefined' && typeof window.gtag === 'function') {
        window.gtag('event', eventName, parameters);
    }
};