import styled from "styled-components";
import { useAuthState } from "react-firebase-hooks/auth";
import { auth, db } from "../firebase.js";
import { Avatar, IconButton, Menu, MenuItem } from "@material-ui/core";
import { useRouter } from "next/router";
import MoreVertIcon from "@material-ui/icons/MoreVert";
import ArrowBackIcon from "@material-ui/icons/ArrowBack";
import { mobile } from "../styles/media.js";
import { useCollection } from "react-firebase-hooks/firestore";
import InsertEmoticonIcon from "@material-ui/icons/InsertEmoticon";
import Message from "./message.js";
import SendIcon from "@material-ui/icons/Send";
import { useEffect, useRef, useState } from "react";
import firebase from "firebase";
import getRecipientEmail from "../utils/getRecipientEmail";
import formatDay from "../utils/formatDay";
import TimeAgo from "timeago-react";
import "emoji-mart/css/emoji-mart.css";
import { Picker } from "emoji-mart";

function ChatScreen({ chat }) {
  const [user] = useAuthState(auth);
  const [input, setInput] = useState("");
  const router = useRouter();
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);
  const [menuAnchor, setMenuAnchor] = useState(null);
  const inputRef = useRef(null);
  const emojiPickerRef = useRef(null);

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

  // Messages, with a divider wherever the day changes. A message that was
  // just sent has no server timestamp yet, so it counts as today.
  const showMessages = () => {
    let previousDay = null;
    return messagesSnapShot?.docs.flatMap((message) => {
      const data = message.data();
      const timestamp = data.timestamp?.toDate().getTime();
      const day = formatDay(timestamp ?? Date.now());
      const items = [];
      if (day !== previousDay) {
        items.push(
          <DayDivider key={`day-${message.id}`}>
            <span>{day}</span>
          </DayDivider>
        );
        previousDay = day;
      }
      items.push(
        <Message
          key={message.id}
          user={data.user}
          message={{ ...data, timestamp }}
        />
      );
      return items;
    });
  };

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
    setShowEmojiPicker(false);
  };

  const addEmoji = (emoji) => {
    setInput((current) => current + emoji.native);
    inputRef.current?.focus();
  };

  // Close the emoji picker on Escape or a click outside of it.
  useEffect(() => {
    if (!showEmojiPicker) return;
    const onPointerDown = (e) => {
      if (!emojiPickerRef.current?.contains(e.target))
        setShowEmojiPicker(false);
    };
    const onKeyDown = (e) => {
      if (e.key === "Escape") setShowEmojiPicker(false);
    };
    document.addEventListener("mousedown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("mousedown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [showEmojiPicker]);

  const recipient = recipientSnapShot?.docs?.[0]?.data();

  const recipientEmail = getRecipientEmail(chat.users, user);
  return (
    <Container>
      <Header>
        <BackButton aria-label="Back to chats" onClick={() => router.push("/")}>
          <ArrowBackIcon />
        </BackButton>

        {recipient?.photoURL ? (
          <Avatar src={recipient.photoURL} alt="" />
        ) : (
          <Avatar>{recipientEmail[0].toUpperCase()}</Avatar>
        )}

        <HeaderInformation>
          <h3>{recipientEmail}</h3>
          <p>
            {!recipientSnapShot ? (
              "\u00a0"
            ) : recipient?.lastSeen ? (
              <>
                last seen <TimeAgo datetime={recipient.lastSeen.toDate()} />
              </>
            ) : recipient ? (
              "last seen recently"
            ) : (
              "hasn't joined WhatsApp 2.0 yet"
            )}
          </p>
        </HeaderInformation>

        <HeaderIcons>
          <IconButton
            aria-label="Chat options"
            aria-haspopup="true"
            onClick={(e) => setMenuAnchor(e.currentTarget)}
          >
            <MoreVertIcon />
          </IconButton>
          <Menu
            anchorEl={menuAnchor}
            keepMounted
            open={!!menuAnchor}
            onClose={() => setMenuAnchor(null)}
          >
            <MenuItem
              onClick={() => {
                setMenuAnchor(null);
                router.push("/");
              }}
            >
              Close chat
            </MenuItem>
          </Menu>
        </HeaderIcons>
      </Header>

      <MessageContainer>
        {showMessages()}
        <EndOfMessage ref={endOfMessageRef} />
      </MessageContainer>

      <InputContainer onSubmit={sendMessage}>
        <div ref={emojiPickerRef}>
          <IconButton
            aria-label="Emoji"
            aria-expanded={showEmojiPicker}
            onClick={() => setShowEmojiPicker((open) => !open)}
          >
            <InsertEmoticonIcon />
          </IconButton>

          {showEmojiPicker && (
            // Enter in the picker's search box shouldn't submit the message.
            <PickerPopover
              onKeyDown={(e) => e.key === "Enter" && e.preventDefault()}
            >
              <Picker
                native
                emoji="sunglasses"
                title="Pick an emoji"
                color="#00a884"
                onSelect={addEmoji}
              />
            </PickerPopover>
          )}
        </div>

        <Input
          ref={inputRef}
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

const Container = styled.div`
  display: flex;
  flex-direction: column;
  min-height: 100%;
`;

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

  min-width: 0;

  > h3 {
    margin: 0 0 3px;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  > p {
    margin: 0;
    font-size: 13px;
    color: gray;
  }
`;
const EndOfMessage = styled.div`
  /* Leave room for the sticky input bar when scrolled into view. */
  scroll-margin-bottom: 90px;
`;

const HeaderIcons = styled.div``;

const DayDivider = styled.div`
  display: flex;
  justify-content: center;
  margin: 12px 0;

  > span {
    padding: 5px 12px;
    border-radius: 8px;
    background-color: white;
    color: #54656f;
    font-size: 12.5px;
    box-shadow: 0 1px 0.5px rgba(11, 20, 26, 0.13);
  }
`;

const BackButton = styled(IconButton)`
  &&& {
    display: none;
    margin-right: 4px;
  }

  ${mobile} {
    &&& {
      display: inline-flex;
    }
  }
`;

const MessageContainer = styled.div`
  padding: 30px;
  background-color: #e5dedb;
  flex: 1;

  ${mobile} {
    padding: 12px 8px;
  }
`;

const Input = styled.input`
  flex: 1;
  /* Inputs don't shrink below their default width in a flex row otherwise,
     which pushed the send button off narrow screens. */
  min-width: 0;
  outline: 0;
  border: none;
  border-radius: 10px;
  align-items: center;
  padding: 20px;
  margin-left: 15px;
  margin-right: 15px;
  background-color: whitesmoke;

  ${mobile} {
    padding: 14px 16px;
    margin-left: 4px;
    margin-right: 4px;
  }
`;

const PickerPopover = styled.div`
  position: absolute;
  bottom: calc(100% + 4px);
  left: 10px;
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
