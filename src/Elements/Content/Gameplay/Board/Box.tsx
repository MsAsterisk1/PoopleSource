import "./Box.css"

type BoxProps = {
    letter?: string;
    highlight?: boolean;
    hint?: boolean;
    hintLetter?: string;
}

export function Box(props: BoxProps) {
    let displayLetter = ""
    if (props.hint && props.hintLetter) {
        displayLetter = props.hintLetter.toUpperCase()
    }
    if (props.letter) {
        displayLetter = props.letter.toUpperCase()
    }

    return (
        <div className={"Box" + (props.highlight ? " highlight" : "") + (props.hint ? " hint" : "") + (props.hintLetter && !props.letter ? " hint-letter" : "")}>
            {displayLetter}
        </div>
    );
}