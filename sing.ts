import assert from "assert";
import { poolSend, setPoolSize } from "./pool.ts";
import fs from "fs/promises"

const poolSize = 10;
const requiredCooldown = 6000;
const delay = 10;

function sleep(ms: number) {
    return new Promise(resolve => setTimeout(resolve, ms));
}

(async () => {
    await setPoolSize(poolSize)

    for (; ;) {
        let lyrics = (await fs.readFile("./lyrics.txt", "utf8")).split('\n').filter(l => l.trim().length)

        if (lyrics.length === 0) {
            try {
                await fs.copyFile("./queue.txt", "./lyrics.txt")
                await fs.unlink("./queue.txt")
            } catch { }
            lyrics = (await fs.readFile("./lyrics.txt", "utf8")).split('\n').filter(l => l.trim().length)
        }

        if (lyrics.length === 0) {
            console.log("Lyrics file empty")
        } else {
            let line = lyrics.pop();
            assert(line !== undefined)

            await fs.writeFile("./lyrics.txt", lyrics.slice(1).join("\n"))

            await poolSend(lyrics[0], requiredCooldown)
        }

        await sleep(delay)
    }
})()
