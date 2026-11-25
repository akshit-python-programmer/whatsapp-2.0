import styled from "styled-components";
import { useAuthState } from "react-firebase-hooks/auth";
import { auth, db } from "../firebase.js";
import { Avatar, IconButton } from "@material-ui/core";
import AttachFileIcon from "@material-ui/icons/AttachFile";
import MoreVertIcon from "@material-ui/icons/MoreVert";
import { useCollection } from "react-firebase-hooks/firestore";
import InsertEmoticonIcon from "@material-ui/icons/InsertEmoticon";
import Message from "./message.js";
import SendIcon from "@material-ui/icons/Send";
import { useEffect, useRef, useState } from "react";
import firebase from "firebase";
import getRecipientEmail from "../utils/getRecipientEmail";
import TimeAgo from "timeago-react";
import "emoji-mart/css/emoji-mart.css";
import { Picker } from "emoji-mart";

function ChatScreen({ chat }) {
  const [user] = useAuthState(auth);
  const [input, setInput] = useState("");
  const [EmojiBarOn, setEmojiBarOn] = useState(true);

  const endOfMessageRef = useRef(null);
  const [messagesSnapShot] = useCollection(
    db
      .collection("chats")
      .doc(chat.id)
      .collection("messages")
      .orderBy("timestamp", "asc")
  );

  const [recipientSnapShot] = useCollection(
    db
      .collection("users")
      .where("email", "==", getRecipientEmail(chat.users, user))
  );

  const showMessages = () =>
    messagesSnapShot?.docs.map((message) => (
      <Message
        key={message.id}
        user={message.data().user}
        message={{
          ...message.data(),
          timestamp: message.data().timestamp?.toDate().getTime(),
        }}
      />
    ));

  // Keep the newest message in view: jump there when the chat opens, then
  // scroll smoothly whenever a message is sent or received.
  const messageCount = messagesSnapShot?.docs.length ?? 0;
  const hasScrolledRef = useRef(false);
  useEffect(() => {
    if (!messageCount) return;
    endOfMessageRef.current?.scrollIntoView({
      behavior: hasScrolledRef.current ? "smooth" : "auto",
      block: "end",
    });
    hasScrolledRef.current = true;
  }, [messageCount]);

  const sendMessage = (e) => {
    e.preventDefault();
    const text = input.trim();
    if (!text) return;

    //Update Last seen
    db.collection("users").doc(user.uid).set(
      {
        lastSeen: firebase.firestore.FieldValue.serverTimestamp(),
      },
      { merge: true }
    );

    db.collection("chats").doc(chat.id).collection("messages").add({
      timestamp: firebase.firestore.FieldValue.serverTimestamp(),
      message: text,
      user: user.email,
      photoURL: user.photoURL,
    });

    setInput("");
  };

  const onEmojiClick = (emojiObject) => {
    console.log(emojiObject);
    setEmojiBarOn(true);
    setInput(input + emojiObject.native);
  };

  const recipient = recipientSnapShot?.docs?.[0]?.data();

  const recipientEmail = getRecipientEmail(chat.users, user);
  return (
    <Container>
      <Header>
        {recipient ? (
          <Avatar src={recipient?.photoURL} />
        ) : (
          <Avatar>{recipientEmail[0]}</Avatar>
        )}

        <HeaderInformation>
          <h3>{recipientEmail}</h3>
          {recipientSnapShot ? (
            <p>
              Last Active :{" "}
              {recipient?.lastSeen?.toDate() ? (
                <TimeAgo datetime={recipient?.lastSeen?.toDate()} />
              ) : (
                "Unavailable"
              )}
            </p>
          ) : (
            <p>Loading Last Active....</p>
          )}
        </HeaderInformation>

        <HeaderIcons>
          <IconButton>
            <AttachFileIcon />
            <MoreVertIcon />
          </IconButton>
        </HeaderIcons>
      </Header>

      <MessageContainer>
        {showMessages()}
        <EndOfMessage ref={endOfMessageRef} />
      </MessageContainer>

      <InputContainer onSubmit={sendMessage}>
        <InsertEmoticonIcon
          onClick={() => {
            setEmojiBarOn(!EmojiBarOn);
          }}
        />

        {EmojiBarOn ? (
          <p></p>
        ) : (
          <Picker
            emoji="sunglasses"
            title="WhatsApp 2.0"
            onSelect={onEmojiClick}
          />
        )}

        <Input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Type a message"
          aria-label="Message"
          maxLength={4096}
          autoFocus
        />
        <IconButton
          type="submit"
          aria-label="Send message"
          disabled={!input.trim()}
        >
          <SendIcon />
        </IconButton>
      </InputContainer>
    </Container>
  );
}

export default ChatScreen;

const Container = styled.div``;

const Header = styled.div`
  position: sticky;
  background-color: white;
  z-index: 100;
  top: 0;
  display: flex;
  padding: 11px;
  height: 80px;
  align-items: center;
  border-bottom: 1px solid whitesmoke;
`;

const HeaderInformation = styled.div`
  margin-left: 15px;
  flex: 1;

  > h3 {
    margin-bottom: 3px;
  }

  > p {
    font-size: 14px;
    color: gray;
  }
`;
const EndOfMessage = styled.div`
  /* Leave room for the sticky input bar when scrolled into view. */
  scroll-margin-bottom: 90px;
`;

const HeaderIcons = styled.div``;

const MessageContainer = styled.div`
  padding: 30px;
  background-color: #e5dedb;
  min-height: calc(100vh - 160px);
`;

const Input = styled.input`
  flex: 1;
  outline: 0;
  border: none;
  border-radius: 10px;
  align-items: center;
  padding: 20px;
  margin-left: 15px;
  margin-right: 15px;
  background-color: whitesmoke;
`;

const InputContainer = styled.form`
  display: flex;
  align-items: center;
  padding: 10px;
  position: sticky;
  bottom: 0;
  background-color: white;
  z-index: 100;
`;
