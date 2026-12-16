import styled from "styled-components";
import Head from "next/head";
import Link from "next/link";
import { useRouter } from "next/router";
import { useAuthState } from "react-firebase-hooks/auth";
import { useDocument } from "react-firebase-hooks/firestore";
import { CircularProgress } from "@material-ui/core";
import Sidebar from "../../components/sidebar";
import ChatScreen from "../../components/chatscreen.js";
import { auth, db } from "../../firebase.js";
import getRecipientEmail from "../../utils/getRecipientEmail";

// Chat data is loaded on the client with the signed-in user's credentials,
// so Firestore security rules can restrict chats to their participants.
function Chat() {
  const router = useRouter();
  const { id } = router.query;
  const [user] = useAuthState(auth);
  const [chatSnapshot, loading, error] = useDocument(
    id ? db.collection("chats").doc(id) : null
  );

  const chat = chatSnapshot?.exists
    ? { id: chatSnapshot.id, ...chatSnapshot.data() }
    : null;

  let content;
  if (chat) {
    content = <ChatScreen key={chat.id} chat={chat} />;
  } else if (!id || loading) {
    content = (
      <Centered>
        <CircularProgress />
      </Centered>
    );
  } else {
    content = (
      <Centered>
        <h2>Chat not found</h2>
        <p>
          {error
            ? "You don't have access to this chat."
            : "This chat doesn't exist or was deleted."}
        </p>
        <Link href="/">Back to your chats</Link>
      </Centered>
    );
  }

  return (
    <Container>
      <Head>
        <title>
          {chat ? `Chat with ${getRecipientEmail(chat.users, user)}` : "Chat"}
        </title>
      </Head>
      <Sidebar />
      <ChatContainer>{content}</ChatContainer>
    </Container>
  );
}

export default Chat;

const Container = styled.div`
  display: flex;
`;
const ChatContainer = styled.div`
  flex: 1;
  min-width: 0;
  overflow-y: auto;
  height: 100vh;
  height: 100dvh;

  ::-webkit-scrollbar {
    display: none;
  }

  --ms-overflow-style: none;
  scrollbar-width: none;
`;

const Centered = styled.div`
  display: grid;
  place-content: center;
  justify-items: center;
  gap: 8px;
  height: 100%;
  color: gray;

  > h2 {
    color: #333;
    margin: 0;
  }

  > a {
    color: #00a884;
    font-weight: 500;
  }
`;
