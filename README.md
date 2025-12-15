# marni.cc chat spammer

- Automatically register users to bypass cooldown
- Reuse registered users from previous sessions.
- Automatically scale up if there are not enought users
- Automatically replace users cannot send messages anymore.

## Usage

```sh
$ npm i # to install deps
$ node sing.ts
```

1. Wait a moment untill all users are registered, it should say lyrics file is empty in your terminal.
2. Create a new text file called `queue.txt`, and paste text your want to send into the file.
3. The file will be deleted once it is queued. It is important you never write directly to lyrics.txt as it is constantly being edited.
