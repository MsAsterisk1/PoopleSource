import "./GameArea.css"
import {useCallback, useEffect, useRef, useState} from "react";
import {RowContainer} from "./Board/RowContainer";
import {Keyboard} from "./Keyboard/Keyboard";
import {
    winGame,
    getGuesses,
    getTimeLastPlayed,
    getTimeLastWon,
    setGuesses, setStreak,
    setTimeLastPlayed, getSavedHintLevel, setHintsUsed, getHintsUsed
} from "../../../localStorageUtils.ts";
import {
    getDist,
    getStartWord,
    getTestStartWord,
    isInWordList,
    isLetter,
    isValidWord,
    oneLetterDifferent
} from "../../../wordUtils.ts";
import {daysSinceEpoch, isToday, isYesterday} from "../../../timeUtils.ts";
import {trackGameEnd, trackGameStart} from "../../../eventUtils.ts";

type GameAreaProps = {
    onGameOver?: (isOnLoad?: boolean) => void;
    test?: boolean;
    testIndex: number;
    hintLevel: number;
    setHintLevel: (hintLevel: number) => void;
    onMakeGuess: (word: string) => void;
}

function readSavedGame() {
    const guesses = getGuesses();
    const needsReset =
        !isToday(getTimeLastPlayed()) ||
        guesses.length === 0 ||
        guesses[0] !== getStartWord();

    return {needsReset, words: needsReset ? [getStartWord()] : guesses};
}

function getGuessError(word: string, previousWord: string) {
    if (word.length !== 4) return "";
    if (!isInWordList(word)) return "Not in word list";
    if (!oneLetterDifferent(word, previousWord)) return "Not one letter different";
    return "";
}

export function GameArea({
                             onGameOver,
                             test = false,
                             testIndex,
                             hintLevel,
                             setHintLevel,
                             onMakeGuess,
                         }: GameAreaProps) {
    // Read storage once, during the first render, so the first paint is already correct.
    const [initialGame] = useState(readSavedGame);

    const [words, setWords] = useState(() =>
        test ? [getTestStartWord(testIndex)] : initialGame.words
    );
    const [currentWord, setCurrentWord] = useState("");
    const [invalidEntry, setInvalidEntry] = useState(false);
    const [errorMessage, setErrorMessage] = useState("");

    const invalidTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

    // Keep localStorage in sync
    useEffect(() => {
        setGuesses(words);
    }, [words]);

    // Runs once, after mount.
    useEffect(() => {
        if (test) return;

        const hint = initialGame.needsReset ? 0 : getSavedHintLevel() ?? 0;
        setHintLevel(hint);

        if (!isYesterday(getTimeLastWon()) && !isToday(getTimeLastWon())) {
            setStreak(0);
        }

        setTimeLastPlayed();

        if (initialGame.needsReset) {
            setHintsUsed(0)

            trackGameStart(daysSinceEpoch())
        }

        if (initialGame.words.at(-1)?.toLowerCase() === "poop") {
            onGameOver?.(true);
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps -- page load only
    }, []);

    // reset whenever the test word changes
    useEffect(() => {
        if (!test) return;
        setWords([getTestStartWord(testIndex)]);
        setCurrentWord("");
    }, [test, testIndex]);

    useEffect(() => () => clearTimeout(invalidTimer.current), []);

    const makeGuess = useCallback((word: string) => {
        onMakeGuess(word);

        const nextWords = [...words, word];
        setWords(nextWords);

        if (word.toLowerCase() === "poop") {
            if (!test) {
                const excessMoves = nextWords.length - 1 - getDist(words[0])
                winGame(excessMoves);
                trackGameEnd(daysSinceEpoch(), excessMoves, getHintsUsed())
            }
            onGameOver?.();
        }
    }, [words, test, onMakeGuess, onGameOver]);

    const handleEnter = useCallback(() => {
        const previousWord = words.at(-1) ?? "";

        if (isValidWord(currentWord, previousWord)) {
            makeGuess(currentWord);
        } else {
            setErrorMessage(getGuessError(currentWord, previousWord));
            setInvalidEntry(true);
            clearTimeout(invalidTimer.current);
            invalidTimer.current = setTimeout(() => setInvalidEntry(false), 1000);
        }

        if (currentWord.length === 4) {
            setCurrentWord("");
        }
    }, [currentWord, words, makeGuess]);

    const registerKey = useCallback((key: string) => {
        if (isLetter(key)) {
            setCurrentWord(w => (w.length < 4 ? w + key : w));
        } else if (key === "Enter") {
            handleEnter();
        } else if (key === "Backspace") {
            setCurrentWord(w => w.slice(0, -1));
        }
    }, [handleEnter]);

    useEffect(() => {
        const onKeyPressed = (event: KeyboardEvent) => registerKey(event.key);
        window.addEventListener("keydown", onKeyPressed);
        return () => window.removeEventListener("keydown", onKeyPressed);
    }, [registerKey]);

    // Scrolling is a consequence of the board changing, not of a key press.
    useEffect(() => {
        const container = document.getElementById("ScrollContainer");
        container?.scrollTo({top: container.scrollHeight, behavior: "smooth"});
    }, [words, currentWord]);

    return (
        <div className="GameArea">
            <RowContainer
                hintLevel={hintLevel}
                errorMessage={errorMessage}
                gameOver={words.at(-1)?.toLowerCase() === "poop"}
                invalidEntry={invalidEntry}
                words={words}
                currentWord={currentWord}
            />
            <Keyboard onKeyPress={registerKey}/>
        </div>
    );
}