import "./MenuDropdown.css"
import {useNavigate} from "react-router";

export function MenuDropdown(props: {
    setShowYesterday: (showYesterday: boolean) => void,
    setShowStats: (showStats: boolean) => void,
    setShowIntro: (showIntro: boolean) => void,
    show: boolean
}) {

    const navigate = useNavigate();

    return (
        <div className={"MenuDropdown" + (props.show ? "" : " collapsed")}>
            <span onClick={() => props.setShowYesterday(true)}>Yesterday's answer</span>
            <span onClick={() => props.setShowStats(true)}>Show stats</span>
            <span onClick={() => props.setShowIntro(true)}>How to play</span>
            <span onClick={() => navigate("/about")}>About</span>
            <span onClick={() => navigate("/privacy")}>Privacy</span>
        </div>
    );
}