# WhatsApp 2.0

A real-time, one-to-one chat app inspired by WhatsApp Web, built with
[Next.js](https://nextjs.org/), [Firebase](https://firebase.google.com/)
(Authentication + Cloud Firestore), Material-UI and styled-components.

## Features

- Sign in with Google
- Start a chat with anyone by email address; existing chats are reused
- Messages appear instantly for both people, with day dividers and timestamps
- Emoji picker
- Search your chats
- "Last seen" status for each contact
- Works on phones: one pane at a time, with a back button
- Firestore security rules that keep each chat private to its two participants

## Getting started

You need Node.js 16 or newer and Yarn.

```bash
yarn install
yarn dev
```

Open [http://localhost:3000](http://localhost:3000). `yarn dev` uses the
Firebase project configured in `firebase.js`.

## Developing against local emulators

To work without touching real data, run the Firebase Auth and Firestore
emulators (the Firestore emulator needs Java installed):

```bash
yarn emulators
```

Then, in a second terminal:

```bash
yarn dev:local
```

The emulators enforce `firestore.rules` and offer a fake Google sign-in, so
you can sign in as several test users in different browser windows.

## Security rules

`firestore.rules` lets signed-in users read profiles but only write their own,
and makes chats and messages readable only by the two people in a chat.
Deploy them to your Firebase project with:

```bash
npx firebase deploy --only firestore:rules
```

## Project structure

| Path                 | What it does                                     |
| -------------------- | ------------------------------------------------ |
| `pages/_app.js`      | Auth gate, theme, and last-seen updates          |
| `pages/index.js`     | Chat list and welcome panel                      |
| `pages/chat/[id].js` | Loads a chat and renders the conversation        |
| `components/`        | Sidebar, chat row, chat screen, message, dialogs |
| `firebase.js`        | Firebase setup (and emulator wiring)             |
| `firestore.rules`    | Firestore security rules                         |

## Deploying

The app deploys to [Vercel](https://vercel.com/new) like any Next.js app. Add
your deployment's domain to **Authentication → Settings → Authorized domains**
in the Firebase console so Google sign-in works there.
