import {Key} from "./Key";
import "./Keyboard.css"
import {useCallback} from "react";

type KeyboardProps = {
    onKeyPress: (str: string) => void;
}

export function Keyboard({ onKeyPress }: KeyboardProps) {
    const stringToKeys = useCallback((str: string) => {
        return str.split("").map((item, index) => {
            return <Key onClick={() => onKeyPress(item)} cap={item.toUpperCase()} key={index} />
        })
    }, [onKeyPress])
    
    const row0 = "qwertyuiop"
    const row1 = "asdfghjkl"
    const row2 = "zxcvbnm"
    
    return (
        <div className="Keyboard">
            <div className={"KeyboardRow"}>
                {stringToKeys(row0)}
            </div>
            <div className={"KeyboardRow"}>
                {stringToKeys(row1)}
            </div>
            <div className={"KeyboardRow"}>
                <Key onClick={() => onKeyPress("Enter")} cap={"Enter"} id={"enter"}/>
                {stringToKeys(row2)}
                <Key onClick={() => onKeyPress("Backspace")} cap={"⌫"} id={"backspace"}/>
            </div>
        </div>
    );
}