export function getGuesses(orElse?: string[]): string[] {
    return JSON.parse(localStorage.getItem("guesses") ?? (JSON.stringify(orElse ?? [])));
}

export function setGuesses(guesses: string[]) {
    localStorage.setItem("guesses", JSON.stringify(guesses));
}


export function getGames(): { [excessMoves: string]: number; } {
    return JSON.parse(localStorage.getItem("games") ?? "{}");
}

export function winGame(excessGuesses: number) {
    const games = getGames()
    if (games[excessGuesses] !== undefined) {
        games[excessGuesses]++
    } else {
        games[excessGuesses] = 1
    }
    localStorage.setItem("games", JSON.stringify(games));
    localStorage.setItem("dateLastWon", JSON.stringify(Date.now()));
    const newStreak = getStreak() + 1
    setStreak(newStreak)

    if (newStreak > getBestStreak()) {
        localStorage.setItem("bestStreak", JSON.stringify(newStreak));
    }

    setTimeLastWon()
}

export function setStreak(streak: number) {
    localStorage.setItem("streak", JSON.stringify(streak));
}

export function getStreak(): number {
    return JSON.parse(localStorage.getItem("streak") ?? "0")
}

export function getBestStreak(): number {
    return JSON.parse(localStorage.getItem("bestStreak") ?? "0")
}


export function getTimeLastPlayed() {
    const lastPlayed = localStorage.getItem("dateLastPlayed");
    if (lastPlayed !== null) {
        return parseInt(lastPlayed)
    } else {
        return undefined;
    }
}

export function setTimeLastPlayed(time?: number) {
    localStorage.setItem("dateLastPlayed", JSON.stringify(time ?? Date.now()));
}

export function getTimeLastWon() {
    const lastWon = localStorage.getItem("dateLastWon");
    if (lastWon !== null) {
        return parseInt(lastWon)
    } else {
        return undefined;
    }
}

export function setTimeLastWon(time?: number) {
    localStorage.setItem("dateLastWon", JSON.stringify(time ?? Date.now()));
}

const MAJOR = 1
const MINOR = 133
const PATCH = 0

function buildVersionString(major: number, minor: number, patch: number) {
    return `${major}.${minor}.${patch}`
}

function parseVersionString(version: string) {
    if (versionStringValid(version)) {
        return version.split(".").map((str) => parseInt(str, 10))
    } else {
        return [-1,-1,-1]
    }
}

export function setLatestVersionPlayedToCurrent() {
    localStorage.setItem("version", buildVersionString(MAJOR, MINOR, PATCH))
}

export function getLatestVersionPlayed() {
    return localStorage.getItem("version");
}

function versionStringValid(version: string) {
    const pattern = /^\d+\.\d+\.\d+$/;
    return pattern.test(version);
}

export function compareVersions(v0: string, v1: string) {
    const [M0, m0, p0] = parseVersionString(v0)
    const [M1, m1, p1] = parseVersionString(v1)

    const majorDiff = Math.sign(M0 - M1)
    const minorDiff = Math.sign(m0 - m1)
    const patchDiff = Math.sign(p0 - p1)

    return Math.sign(4 * majorDiff + 2 * minorDiff + patchDiff)
}
const OBFUSCATE_MASK = 0x9E31032C // random 32 bit int
const OBFUSCATE_OFFSET = 1234

export function setHints(value: number) {
    setObfuscated("hints", value)
}

export function getHints() {
    return getObfuscated("hints")
}

function setObfuscated(key: string, value: number) {
    let obfs_key = key;
    try {
        obfs_key = btoa(key);
    } catch {
        // Default to unobfuscated key
    }
    
    localStorage.setItem(obfs_key, (((value + OBFUSCATE_OFFSET) ^ OBFUSCATE_MASK) >>> 0).toString(35));
}

function getObfuscated(key: string) {
    let obfs_key = key;
    try {
        obfs_key = btoa(key);
    } catch {
        // Default to unobfuscated key
    }

    const value = localStorage.getItem(obfs_key)

    if (value === null) {
        return undefined
    } else {
        return ((parseInt(value, 35) ^ OBFUSCATE_MASK) - OBFUSCATE_OFFSET) >>> 0;
    }
}