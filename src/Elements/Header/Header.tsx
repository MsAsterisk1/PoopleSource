import logo from "./Poople.svg"
import "./Header.css"
import {daysSinceEpoch} from "../../timeUtils.ts";
import {getStartWord} from "../../wordUtils.ts";
import {MenuDropdown} from "./MenuDropdown.tsx";
import {useCallback, useEffect, useRef, useState} from "react";
import HintButton from "./HintButton.tsx";
import Tooltip from "../Tooltip/Tooltip.tsx";
import {
    getLatestVersionPlayed,
    getTimeLastWon,
    setLatestVersionPlayedToCurrent
} from "../../localStorageUtils.ts";
import {compareVersions} from "../../versionManager.ts";


type HeaderProps = {
    setShowYesterday: (showYesterday: boolean) => void;
    setShowStats: (showStats: boolean) => void;
    setShowIntro: (showIntro: boolean) => void;
    disableHint: boolean;
    revealHint: () => void;
    gameWon: boolean;
}

export function Header(props: HeaderProps) {

    const [showMenuDropdown, setShowMenuDropdown] = useState(false)

    const [showMenuDropdownTooltip, setShowMenuDropdownTooltip] = useState(false)
    
    useEffect(() => {

        // v1.133.0: layout changed
        if (compareVersions(getLatestVersionPlayed() ?? "0.0.0", "1.133.0") === -1 && getTimeLastWon() !== undefined) {
            setShowMenuDropdownTooltip(true)
        }
        
        setLatestVersionPlayedToCurrent()
    }, [])
    
    const menuButtonRef = useRef(null);

    const onMenuButtonClick = useCallback(() => {
        setShowMenuDropdown(value => !value);
        setShowMenuDropdownTooltip(false)
    }, [])
    
    return (
        <div className="Header">
            <div className="header-container">
                <div className="title">
                    <h1>Poople</h1>
                    <img src={logo} alt={"💩"}/>
                </div>
                <span className={"subheader"}>#{daysSinceEpoch()}: {getStartWord().toUpperCase()}</span>
                <div className={"header-buttons"}>
                    <HintButton isGameWon={props.gameWon} disableHint={props.disableHint} revealHint={props.revealHint}/>
                    {/*<div id={"hint-button"}></div>*/}
                    <div id={"menu-button"} ref={menuButtonRef} className={showMenuDropdown ? "menu-active" : ""} onClick={onMenuButtonClick}>☰</div>
                    <Tooltip anchorRef={menuButtonRef} isVisible={showMenuDropdownTooltip} content={"Stats and yesterday's answer have moved here!"} variant={"info"}/>
                </div>
            </div>
            <MenuDropdown setShowYesterday={props.setShowYesterday} setShowStats={props.setShowStats} setShowIntro={props.setShowIntro} show={showMenuDropdown}/>
            <hr/>
        </div>
    );
}