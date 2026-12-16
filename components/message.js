import { useAuthState } from "react-firebase-hooks/auth";
import styled from "styled-components";
import { auth } from "../firebase";
import moment from "moment";
import { mobile } from "../styles/media.js";

function Message({ user, message }) {
  const [userLoggedIn] = useAuthState(auth);

  const TypeOfMessage = user === userLoggedIn?.email ? Sender : Reciever;

  return (
    <Container>
      <TypeOfMessage>
        {message.message}
        <TimeStamp>
          {message.timestamp ? moment(message.timestamp).format("LT") : "..."}
        </TimeStamp>
      </TypeOfMessage>
    </Container>
  );
}

export default Message;

const Container = styled.div``;

const MessageElement = styled.p`
  width: fit-content;
  max-width: min(65%, 560px);
  padding: 10px 15px;
  border-radius: 8px;
  margin: 6px 10px;
  min-width: 80px;
  padding-bottom: 24px;
  position: relative;
  text-align: left;
  white-space: pre-wrap;
  overflow-wrap: anywhere;
  line-height: 1.4;
  box-shadow: 0 1px 0.5px rgba(11, 20, 26, 0.13);

  ${mobile} {
    max-width: 85%;
    margin: 6px 4px;
  }
`;

const Sender = styled(MessageElement)`
  margin-left: auto;
  background-color: #dcf8c6;
`;

const Reciever = styled(MessageElement)`
  background-color: white;
`;

const TimeStamp = styled.span`
  color: gray;
  padding: 6px 10px;
  font-size: 11px;
  position: absolute;
  bottom: 0;
  right: 0;
`;
