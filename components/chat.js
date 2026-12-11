import { Avatar } from "@material-ui/core";
import { useAuthState } from "react-firebase-hooks/auth";
import styled from "styled-components";
import Link from "next/link";
import { useRouter } from "next/router";
import { auth, db } from "../firebase.js";
import getRecipientEmail from "../utils/getRecipientEmail";
import { useCollection } from "react-firebase-hooks/firestore";

function Chat({ id, users }) {
  const router = useRouter();
  const [user] = useAuthState(auth);
  const recipentEmail = getRecipientEmail(users, user);
  const [recipentSnapshot] = useCollection(
    db.collection("users").where("email", "==", recipentEmail)
  );

  const recipent = recipentSnapshot?.docs?.[0]?.data();
  const isActive = router.query.id === id;

  return (
    <Link href={`/chat/${id}`} passHref>
      <Container
        aria-current={isActive ? "page" : undefined}
        $active={isActive}
      >
        {recipent?.photoURL ? (
          <UserAvatar src={recipent.photoURL} alt="" />
        ) : (
          <UserAvatar>{recipentEmail[0].toUpperCase()}</UserAvatar>
        )}

        <p>{recipentEmail}</p>
      </Container>
    </Link>
  );
}

export default Chat;

const Container = styled.a`
  display: flex;
  align-items: center;
  cursor: pointer;
  padding: 15px;
  word-break: break-word;
  background-color: ${({ $active }) => ($active ? "#f0f2f5" : "transparent")};

  :hover {
    background-color: ${({ $active }) => ($active ? "#e9eaeb" : "#f5f6f6")};
  }

  :focus-visible {
    outline: 2px solid #00a884;
    outline-offset: -2px;
  }

  > p {
    margin: 0;
  }
`;

const UserAvatar = styled(Avatar)`
  margin: 5px;
  margin-right: 15px;
`;
