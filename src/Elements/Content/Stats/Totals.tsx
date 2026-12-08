import "./Totals.css"
import {getBestStreak, getGames, getStreak} from "../../../localStorageUtils.ts";

type TotalsProps = {
    gameWon: boolean
}

export function Totals({ gameWon }: TotalsProps) {
    let wins = 0
    let avgExtra = 0
    for (const entry in getGames()) {
        wins += getGames()[entry]
        avgExtra += getGames()[entry] * parseInt(entry)
    }
    if (wins > 0) {
        avgExtra = avgExtra / wins
    } else {
        avgExtra = 0
    }

    const FIRST_STREAK_HINT_MESSAGE = <b style={{whiteSpace: "nowrap"}}>Free hint at 10!</b>
    const NEXT_STREAK_HINT_MESSAGE = <b style={{whiteSpace: "nowrap"}}>Next free hint at {10 * Math.ceil((getStreak() + 1) / 10)}!</b>
    const FREE_HINT_GRANTED_MESSAGE = <>
        <b style={{whiteSpace: "nowrap"}}>You got a free hint!</b><br/>
        <p style={{whiteSpace: "nowrap"}}>Next free hint at {10 * Math.ceil((getStreak() + 1) / 10)}!</p>
    </>

    const streak = getStreak()
    let streak_message
    if (streak < 10) {
        streak_message = FIRST_STREAK_HINT_MESSAGE
    } else if (streak % 10 === 0) {
        streak_message = FREE_HINT_GRANTED_MESSAGE
    } else {
        streak_message = NEXT_STREAK_HINT_MESSAGE
    }

    return (
        <div className="Totals">
            <b>Stats:</b>
            <div className={"Entries"}>
                <div className={"Entry"}>
                    <h2>{wins}</h2>
                    <p>Wins</p>
                </div>
                <div className={"Entry"}>
                    <h2>{avgExtra.toFixed(2)}</h2>
                    <p>Avg. Extra Moves</p>
                </div>
                <div className={"Entry"}>
                    <h2>{getStreak()}</h2>
                    <p>Current Streak</p>
                    {gameWon ? streak_message : null}
                </div>
                <div className={"Entry"}>
                    <h2>{getBestStreak()}</h2>
                    <p>Best Streak</p>
                </div>
            </div>
        </div>
    );
}