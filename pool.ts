import { register, registerMultiple } from "./register.ts";
import fs from "fs"

interface PoolItem {
    id: string,
    username: string,
    lastMessage: number,
}

let pool: PoolItem[];

try {
    pool = JSON.parse(fs.readFileSync("./pool.json", "utf8"))
} catch (e) {
    pool = []
}

function savePool() {
    fs.writeFileSync("pool.json", JSON.stringify(pool))
}

export async function setPoolSize(n: number) {
    let res = await registerMultiple(n - pool.length)
    pool = pool.concat(res.map(([id, name]) => ({ id, username: name, lastMessage: 0 })));
    savePool()
}

export async function poolSend(message: string, cooldown: number): Promise<boolean> {
    let id: string, username: string;
    let poolItem = pool.pop() ?? ([id, username] = await register(), { id, username, lastMessage: 0 });

    if (Date.now() - poolItem.lastMessage < cooldown) {
        pool.unshift(poolItem);
        poolItem = ([id, username] = await register(), { id, username, lastMessage: 0 })
    }

    try {
        const res = await (await fetch("http://marni.cc/api/chat", {
            "credentials": "omit",
            "headers": {
                "User-Agent": "Mozilla/5.0 (X11; Linux x86_64; rv:145.0) Gecko/20100101 Firefox/145.0",
                "Accept": "*/*",
                "Accept-Language": "en-GB,en;q=0.5",
                "Content-Type": "application/json",
                "Sec-GPC": "1",
                "Priority": "u=4"
            },
            "referrer": "http://marni.cc/",
            "body": JSON.stringify({ userId: poolItem.id, text: message, username: poolItem.username }),
            "method": "POST",
            "mode": "cors"
        })).json();

        if ("success" in res && res.success) {
            console.log(`> ${message}`)
            poolItem.lastMessage = Date.now()
            pool.push(poolItem)
            savePool()

            return true;
        } else {
            console.error(await res.json())
            return false
        }

    } catch (e) {
        return false;
    }
}
