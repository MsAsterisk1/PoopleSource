import {Row} from "./Row";
import "./RowContainer.css"
import {getBestLetterToChange, getBestNextLetter} from "../../../../wordUtils.ts";
import {useCallback, useEffect, useState} from "react";

type RowContainerProps = {
    words: string[];
    gameOver?: boolean;
    currentWord: string;
    invalidEntry?: boolean;
    errorMessage: string;
    hintLevel: number;
}

export function RowContainer(props: RowContainerProps) {

    const [hintColumn, setHintColumn] = useState(-1)
    const [hintLetter, setHintLetter] = useState("")

    useEffect(() => {
        if (props.hintLevel < 1) {
            setHintColumn(-1)
            setHintLetter("")
        }
        if (props.hintLevel >= 1) {
            setHintColumn(getBestLetterToChange(props.words.at(-1) ?? ""))
        }
        if (props.hintLevel >= 2) {
            setHintLetter(getBestNextLetter(props.words.at(-1) ?? "") ?? "")
        }
        
    }, [props.hintLevel, props.words])
    
    const wordToRow = useCallback((word: string, index: number) => {
        if (index === props.words.length - 1) {
            return <Row hintColumn={hintColumn} hintLetter={hintLetter} word={word} key={index} />;
        } else {
            return <Row word={word} key={index}/>;
        }
    }, [hintColumn, hintLetter, props.words.length])

    function MakeRows() {
        return [
            ...props.words.map(wordToRow),
            !props.gameOver ? <Row
                wiggle={props.invalidEntry}
                suppressHighlight
                word={props.currentWord}
                id={"currentWordRow"}
                key={props.words.length}
                hintColumn={hintColumn}
                hintLetter={hintLetter}
            /> : null,
        ];
    }

    return (
        <div className={"RowContainer" + (props.gameOver ? " jump" : "")}>
            <span className={"ErrorMessage" + (!props.invalidEntry ? " hide" : "")}>{props.errorMessage}</span>
            <div className={"FadeArea"}>
                <div id={"ScrollContainer"}>
                    {MakeRows()}
                </div>
            </div>
        </div>
    );
}