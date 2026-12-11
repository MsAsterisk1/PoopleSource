export const MAJOR = 1
export const MINOR = 134
export const PATCH = 0

export const VERSION = buildVersionString(MAJOR, MINOR, PATCH)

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