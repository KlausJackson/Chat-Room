# Chat Room

Real-time, ephemeral chat room application built with Node.js, Express, Socket.IO, React, MinIO and MongoDB.

It was made by hand, now it's made by machine... At least it's in better quality now.

## Features

- **Ephemeral Rooms:** Rooms (and their messages) are soft-deleted from the user's perspective when the last user leaves. Refreshing the page or briefly losing the connection keeps your place.
- **No Accounts Required:** Users are identified by their chosen display name and IP address for the session.
- **Role Management:**
  - **Owner:** The creator of the room. Can manage admins, change the room name, and configure settings.
  - **Admins:** Designated by the owner with specific rights (kick, ban, lock, set bad words, change password).
  - Roles belong to an IP address, so people behind the same IP share them.
- **Hidden Status:** Owners and Admins can choose to hide their status badge from other users while retaining their permissions. Other admins of the room still see it.
- **File Sharing:** Upload and share files, images, and audio up to 100MB.
- **Message Filtering:** Toggle a default bad-words filter or specify custom filtered words for a room.
- **Search:** Search through the room's message history and shared files.
- **UI:** A modern, dark-themed, glass-morphism UI.

## Preview

![Chat Room Preview](./preview.png)

## Installation & Setup

### Requirements

- Node.js (v18+ recommended)
- MongoDB (Running locally or accessible via connection string - edit in `backend/.env`)
- MinIO

### Setup

In each of the `backend` and `frontend` directories, run:
```bash
npm install
```

Copy `backend/.env.example` to `backend/.env` and adjust it. All values are optional, these are the defaults:
```
PORT=3000
MONGODB_URI=mongodb://127.0.0.1:27017/chat_room
MINIO_ENDPOINT=localhost
MINIO_PORT=9000
MINIO_USE_SSL=false
MINIO_ACCESS_KEY=minioadmin
MINIO_SECRET_KEY=minioadmin
MINIO_BUCKET=chat-room
CORS_ORIGIN=*
TRUST_PROXY=false
DISCONNECT_GRACE_MS=10000
```

- `TRUST_PROXY`: set to `true` **only** when the backend runs behind a reverse proxy that sets `X-Forwarded-For`. Without it all users behind the proxy share one IP. Enabling it without a proxy lets anyone fake their IP.
- `DISCONNECT_GRACE_MS`: how long a disconnected user keeps their place in the room.

The MinIO bucket is created on startup. If MinIO is not running, chat still works but file sharing does not.

Configure environment variables in `frontend/.env`:
```
PORT=3001
REACT_APP_BACKEND_URL=http://localhost:3000
```

Without `REACT_APP_BACKEND_URL` the app uses port 3000 on the host it was opened from, so other devices on your LAN can use it at `http://<your-ip>:3001`.

Start the server and client in separate terminal windows:
```bash
npm start
```

*Soft Delete:* The backend uses soft-delete.
- When the last user leaves a room, the `Room` and its `Messages` are marked with a `deletedAt` timestamp.
- Handlers filter queries with `deletedAt: null` to hide closed rooms from users.

## Project Architecture

### Backend

Implements a RESTful API with WebSocket support for real-time communication. The backend is built with Node.js, Express, Socket.IO, MongoDB for data storage and MinIO for object storage.

```
backend/
├── src/
│   ├── config/
│   │   └── index.js
│   ├── handlers/
│   │   ├── admin/
│   │   │   ├── adminAction.js
│   │   │   ├── ban.js
│   │   │   ├── changePassword.js
│   │   │   ├── changeRoomName.js
│   │   │   ├── index.js
│   │   │   ├── kick.js
│   │   │   ├── makeAdmin.js
│   │   │   ├── removeAdmin.js
│   │   │   ├── setFilter.js
│   │   │   ├── setRights.js
│   │   │   ├── toggleLock.js
│   │   │   ├── toggleVisibility.js
│   │   │   └── transferOwnership.js
│   │   ├── message/
│   │   │   ├── index.js
│   │   │   ├── search.js
│   │   │   └── send.js
│   │   ├── room/
│   │   │   ├── create.js
│   │   │   ├── index.js
│   │   │   ├── join.js
│   │   │   └── leave.js
│   │   └── index.js
│   ├── models/
│   │   ├── BannedIP.js
│   │   ├── Message.js
│   │   ├── Room.js
│   │   └── User.js
│   ├── routes/
│   │   └── files.js
│   ├── services/
│   │   ├── banService.js
│   │   ├── messageService.js
│   │   ├── roomService.js
│   │   └── storage.js
│   ├── utils/
│   │   ├── AppError.js
│   │   ├── ip.js
│   │   ├── onEvent.js
│   │   ├── rights.js
│   │   ├── roomLock.js
│   │   ├── validate.js
│   │   └── wordFilter.js
│   ├── app.js
│   ├── database.js
│   └── index.js
├── .env.example
├── package-lock.json
└── package.json
```

#### REST Endpoints

*   **`POST /upload`**: Handles multipart/form-data file uploads.
    *   **Parameters**:
        *   `file`: The file buffer to upload.
        *   `roomId`: The destination room database ID.
        *   `sessionToken`: The secret token returned by `createRoom` / `joinRoom`.
    *   **Response**: `200 OK` with JSON `{ success: true, message: { ... } }` or error code.
*   **`GET /uploads/:roomId/:fileName`**: Streams the requested file from MinIO with proper headers (images, audio, video and PDF open in the browser, other types download). Returns 404 once the room is closed.
*   **`GET /health`**: Simple health check returning `{ status: "ok" }`.

#### Socket.IO API

##### Client-to-Server (Emit)

Every event answers its callback with `{ success: true, ... }` or `{ error }`.

*   `createRoom` `{ roomName, username, roomPassword }` -> Returns `{ room: { id, name }, sessionToken }` or error.
*   `joinRoom` `{ roomId, username, roomPassword, sessionToken }` -> Adds the user to the room, returns the same as `createRoom`. With a valid `sessionToken` it resumes that session instead, without the password.
*   `leaveRoom` -> Leaves the active room.
*   `sendMessage` `{ messageText }` -> Sends a text message to the room.
*   `searchMessages` `{ query }` -> Searches room history (messages/files/usernames).
*   `kickUser` `{ socketIdToKick, reason }` -> Kicks a user from the room.
*   `adminBanIP` `{ ipToBan, reason }` -> Bans a user's IP address.
*   `adminUnbanIP` `{ ipToUnban }` -> Unbans an IP address.
*   `toggleLockRoom` -> Locks or unlocks a room.
*   `adminMakeAdmin` `{ targetUserSocketId }` -> Promotes an active user to Admin.
*   `removeAdmin` `{ targetSocketId }` -> Demotes an Admin.
*   `setAdminRights` `{ targetSocketId, newRights }` -> Configures rights for an Admin.
*   `adminChangePassword` `{ newPassword }` -> Changes or removes the room password.
*   `createRightPreset` `{ presetName, presetRights }` -> Saves a named set of admin rights (no UI yet).
*   `adminSetFilteredWords` `{ filteredWords }` -> Configures custom filtered words.
*   `adminToggleDefaultFilter` -> Toggles the default library word filter.
*   `changeRoomName` `{ newName }` -> Renames the room.
*   `toggleStatusVisibility` -> Toggles whether Admin/Owner badges are visible.
*   `transferOwnership` `{ targetUserSocketId }` -> Transfers ownership of the room.

##### Server-to-Client (Listen)

*   `loadMessages` -> Emits last 50 messages/files upon joining a room.
*   `newMessage` -> Broadcasts any new incoming message or file.
*   `roomDetailsUpdated` -> Sends regular users the public room info and user roles (with hidden status masked).
*   `adminRoomDetailsUpdated` -> Sends admins the detailed room configuration, true roles and raw IP addresses instead.
*   `personalStatus` -> Sends current user their true role state and available action rights.
*   `kicked` -> Sent to a user when they are kicked or banned.

### Frontend

Uses React, Socket.IO client and plain CSS. Messages support Markdown, which is sanitized with DOMPurify.

```
frontend/
├── src/
│   ├── components/
│   │   ├── chat/
│   │   │   ├── ChatHeader.js
│   │   │   ├── ChatRoom.js
│   │   │   ├── FileAttachment.js
│   │   │   ├── MessageComposer.js
│   │   │   ├── MessageItem.js
│   │   │   ├── MessageList.js
│   │   │   └── SearchPanel.js
│   │   ├── sidebar/
│   │   │   ├── RoomId.js
│   │   │   ├── RoomSettings.js
│   │   │   ├── SettingForm.js
│   │   │   ├── Sidebar.js
│   │   │   └── UserItem.js
│   │   └── ui/
│   │       ├── Avatar.js
│   │       ├── ConfirmDialog.js
│   │       ├── Icon.js
│   │       ├── Switch.js
│   │       └── Toasts.js
│   ├── hooks/
│   │   ├── useChatRoom.js
│   │   └── useRoomAction.js
│   ├── pages/
│   │   └── Home.js
│   ├── services/
│   │   ├── session.js
│   │   ├── socket.js
│   │   └── upload.js
│   ├── styles/
│   │   ├── base.css
│   │   ├── chat.css
│   │   ├── home.css
│   │   ├── index.css
│   │   ├── sidebar.css
│   │   └── ui.css
│   ├── utils/
│   │   ├── clipboard.js
│   │   ├── format.js
│   │   └── markdown.js
│   ├── App.js
│   └── index.js
├── .env
├── package-lock.json
└── package.json
```

