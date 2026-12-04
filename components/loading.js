import { CircularProgress } from "@material-ui/core";
import styled from "styled-components";

function Loading() {
  return (
    <Container>
      <img
        src="https://upload.wikimedia.org/wikipedia/commons/6/6b/WhatsApp.svg"
        alt=""
        height={120}
        width={120}
      />
      <CircularProgress style={{ color: "#00a884" }} aria-label="Loading" />
    </Container>
  );
}

export default Loading;

const Container = styled.div`
  display: grid;
  place-content: center;
  justify-items: center;
  gap: 32px;
  height: 100vh;
  background-color: #f0f2f5;
`;
