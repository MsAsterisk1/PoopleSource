import "./MenuDropdown.css"

export function MenuDropdown(props: {
    setShowYesterday: (showYesterday: boolean) => void,
    setShowStats: (showStats: boolean) => void,
    setShowIntro: (showIntro: boolean) => void,
    show: boolean
}) {

    return (
        <div className={"MenuDropdown" + (props.show ? "" : " collapsed")}>
            <span onClick={() => props.setShowYesterday(true)}>Yesterday's answer</span>
            <span onClick={() => props.setShowStats(true)}>Show stats</span>
            <span onClick={() => props.setShowIntro(true)}>How to play</span>
            <a href={"/about"}>About</a>
            <a href={"/privacy"}>Privacy</a>
        </div>
    );
}