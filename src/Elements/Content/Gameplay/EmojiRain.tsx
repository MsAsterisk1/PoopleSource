import "./EmojiRain.css"
import {useMemo} from "react";

type EmojiRainProps = {
    count: number,
    active?: boolean,
}

type Drop = {
    left: number
    rotation: number
    delay: number
    duration: number
}

function makeDrops(count: number): Drop[] {
    return Array.from({length: count}, () => ({
        left: Math.random() * 100,
        rotation: Math.random() * 30 - 15,
        delay: Math.random() * 3000,
        duration: Math.random() * 1000 + 2500,
    }))
}

export function EmojiRain({count, active = false}: EmojiRainProps) {
    const drops = useMemo(() => makeDrops(count), [count])

    if (!active) return null

    return (
        <div className="EmojiRain">
            {drops.map((drop, i) => (
                <div
                    key={i}
                    className="EmojiRaindrop"
                    style={{
                        left: `${drop.left}%`,
                        animationDelay: `${drop.delay}ms`,
                        animationDuration: `${drop.duration}ms`,
                        rotate: `${drop.rotation}deg`,
                    }}
                >
                    💩
                </div>
            ))}
        </div>
    )
}