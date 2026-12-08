import "./Box.css"
import {useEffect, useState} from "react";

type BoxProps = {
    letter?: string;
    highlight?: boolean;
    hint?: boolean;
    hintLetter?: string;
}

export function Box(props: BoxProps) {
    const [displayLetter, setDisplayLetter] = useState("")

    useEffect(() => {
        if (props.letter) {
            setDisplayLetter(props.letter.toUpperCase())
        } else if (props.hint && props.hintLetter) {
            setDisplayLetter(props.hintLetter.toUpperCase())
        } else {
            setDisplayLetter("")
        }
    }, [props.hint, props.hintLetter, props.letter])
    
    return (
        <div className={"Box" + (props.highlight ? " highlight" : "") + (props.hint ? " hint" : "") + (props.hintLetter && !props.letter ? " hint-letter" : "")}>
            {displayLetter}
        </div>
    );
}