export async function register(retry: number = 1): Promise<[string, string]> {
    const id = Math.random().toString(36).substring(2, 15);
    const name = `${id.slice(5)}-user`;

    try {
        const res: object = (await fetch("https://marni.cc/api/chat", {
            method: "POST", headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                userId: id,
                username: name,
                action: "register"
            })
        })).json();


        if ("error" in res) {
            console.log("Register failed, retrying " + retry)
            return await register(retry + 1)
        } else {
            return [id, name];
        }
    } catch (n) {
        console.log(`Register failed, ${n}, retrying ${retry}`)
        return await register(retry + 1)
    }
}

export async function registerMultiple(n: number): Promise<[string, string][]> {
    let res: Promise<[string, string]>[] = [];

    for (let i = 0; i < n; i++) {
        res.push(register())
    }

    return await Promise.all(res);
}
