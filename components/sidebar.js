import {
  Avatar,
  Button,
  IconButton,
  Menu,
  MenuItem,
  Tooltip,
} from "@material-ui/core";
import styled from "styled-components";
import ChatIcon from "@material-ui/icons/Chat";
import SearchIcon from "@material-ui/icons/Search";
import MoreVertIcon from "@material-ui/icons/MoreVert";
import { useState } from "react";
import { useRouter } from "next/router";
import { auth, db } from "../firebase.js";
import { useAuthState } from "react-firebase-hooks/auth";
import { useCollection } from "react-firebase-hooks/firestore";
import Chat from "./chat.js";
import getRecipientEmail from "../utils/getRecipientEmail";
import { mobile } from "../styles/media.js";
import NewChatDialog from "./newchatdialog.js";

function Sidebar() {
  const router = useRouter();
  const [user] = useAuthState(auth);
  const [newChatOpen, setNewChatOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [menuAnchor, setMenuAnchor] = useState(null);
  const userChatRef = db
    .collection("chats")
    .where("users", "array-contains", user.email);

  const [chatSnapshot, loading, error] = useCollection(userChatRef);

  const query = search.trim().toLowerCase();
  const chats = (chatSnapshot?.docs ?? []).filter((chat) =>
    getRecipientEmail(chat.data().users, user)?.toLowerCase().includes(query)
  );

  const findChatWith = (email) =>
    chatSnapshot?.docs.find((chat) =>
      chat.data().users.some((address) => address.toLowerCase() === email)
    );

  // Opens the existing chat with this person, or creates one.
  const startChat = async (email) => {
    if (email === user.email.toLowerCase()) {
      return "You can't start a chat with yourself.";
    }
    const existing = findChatWith(email);
    if (existing) {
      router.push(`/chat/${existing.id}`);
      return null;
    }
    const chatRef = await db.collection("chats").add({
      users: [user.email, email],
    });
    router.push(`/chat/${chatRef.id}`);
    return null;
  };

  return (
    <Container $chatOpen={!!router.query.id}>
      <Header>
        <Tooltip title={user.email}>
          <Avatar src={user.photoURL} alt={user.displayName || user.email} />
        </Tooltip>

        <IconContainer>
          <Tooltip title="New chat">
            <IconButton
              aria-label="New chat"
              onClick={() => setNewChatOpen(true)}
            >
              <ChatIcon />
            </IconButton>
          </Tooltip>

          <IconButton
            aria-label="Menu"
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
                setNewChatOpen(true);
              }}
            >
              New chat
            </MenuItem>
            <MenuItem
              onClick={() => {
                setMenuAnchor(null);
                auth.signOut();
              }}
            >
              Sign out
            </MenuItem>
          </Menu>
        </IconContainer>
      </Header>

      <Search>
        <SearchIcon />
        <SearchInput
          type="search"
          placeholder="Search chats"
          aria-label="Search chats"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </Search>

      <SidebarButton onClick={() => setNewChatOpen(true)}>
        Start a New Chat
      </SidebarButton>

      <NewChatDialog
        open={newChatOpen}
        onClose={() => setNewChatOpen(false)}
        onSubmit={startChat}
      />

      {/* List of Chats */}
      {chats.map((chat) => (
        <Chat key={chat.id} id={chat.id} users={chat.data().users} />
      ))}

      {chatSnapshot && !chats.length && (
        <EmptyList>
          {query
            ? `No chats match "${search.trim()}".`
            : "No chats yet. Start one to say hello!"}
        </EmptyList>
      )}
    </Container>
  );
}

export default Sidebar;

const Container = styled.div`
  flex: 0.45;
  background-color: white;
  border-right: 1px solid whitesmoke;
  height: 100vh;
  height: 100dvh;
  min-width: 300px;
  max-width: 300px;
  overflow-y: auto;
  scrollbar-width: none;

  ::-webkit-scrollbar {
    display: none;
  }

  -ms-overflow-style: none;

  ${mobile} {
    flex: 1;
    min-width: 0;
    max-width: none;
    border-right: none;
    display: ${({ $chatOpen }) => ($chatOpen ? "none" : "block")};
  }
`;

const Search = styled.div`
  display: flex;
  align-items: center;
  padding: 20px;
  border-radius: 2px;
`;

const SidebarButton = styled(Button)`
  width: 100%;

  &&& {
    border-top: 1px solid whitesmoke;
    border-bottom: 1px solid whitesmoke;
  }
`;

const SearchInput = styled.input`
  outline-width: 0;
  border: none;
  flex: 1;
  margin-left: 8px;
  font-size: 14px;
  background: transparent;
`;

const EmptyList = styled.p`
  padding: 24px;
  text-align: center;
  color: gray;
  font-size: 14px;
`;

const Header = styled.div`
  display: flex;
  position: sticky;
  top: 0;
  background-color: white;
  z-index: 1;
  justify-content: space-between;
  align-items: center;
  padding: 15px;
  height: 80px;
  border-bottom: 1px solid whitesmoke;
`;

const IconContainer = styled.div``;
