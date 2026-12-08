import {HistogramBar} from "./HistogramBar";

import "./Histogram.css"
import {getGames, getGuesses} from "../../../../localStorageUtils.ts";
import {getDist} from "../../../../wordUtils.ts";

type HistogramProps = {
    showHighlight: boolean
}

const NUM_BUCKETS = 7

function buildDistribution(numBuckets: number): number[] {
    const games = getGames();
    const data = new Array<number>(numBuckets).fill(0);

    for (const [key, count] of Object.entries(games)) {
        const bucket = Math.min(Number(key), numBuckets - 1);
        data[bucket] += count;
    }

    return data;
}

export function Histogram({ showHighlight }: HistogramProps) {
    const data = buildDistribution(NUM_BUCKETS)
    const total = data.reduce((sum, n) => sum + n, 0)
    const guesses: string[] = getGuesses()
    const shortestDist = getDist(guesses[0] ?? "")
    const highlightIndex = guesses.length - 1 - shortestDist

    return (
        <div className="Histogram">
            <b>Distribution:</b>
            <p className="HistogramAxisLabel">Extra moves</p>
            {data.map((value, i) => {
                const isLast = i === NUM_BUCKETS - 1;
                const highlight =
                    showHighlight &&
                    (highlightIndex === i || (isLast && highlightIndex >= i));

                return (
                    <HistogramBar
                        key={i}
                        label={isLast ? `${i}+` : String(i)}
                        value={value}
                        total={total}
                        highlight={highlight}
                    />
                );
            })}
        </div>
    );
}