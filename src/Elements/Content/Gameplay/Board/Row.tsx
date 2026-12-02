import {Box} from "./Box";
import "./Row.css"
import {useCallback} from "react";

type RowProps = {
    word?: string
    id?: string
    suppressHighlight?: boolean
    wiggle?: boolean
    hintColumn?: number
    hintLetter?: string
}

export function Row(props: RowProps) {

    const makeBox = useCallback((word: string, index: number) => {
        const letter = word.at(index) ?? "";

        const highlight = !props.suppressHighlight && letter.toLowerCase() === "poop".at(index);

        return <Box key={index} letter={letter} hint={index === props.hintColumn} hintLetter={props.hintLetter} highlight={highlight} />;
    }, [props.hintColumn, props.hintLetter, props.suppressHighlight])

    const makeAllBoxes = useCallback((word: string) => {
        const boxes = [];
        for (let i = 0; i < 4; i++) {
            boxes.push(makeBox(word, i))
        }
        return boxes
    }, [makeBox])
    
    return (
        <div className={"Row" + (props.wiggle ? " wiggle" : "")} id={props.id}>
            {
                makeAllBoxes(props.word ?? "")
            }
        </div>
    );
}