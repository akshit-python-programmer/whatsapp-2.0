import Head from "next/head";
import styled from "styled-components";
import Sidebar from "../components/sidebar.js";
import { mobile } from "../styles/media.js";

export default function Home() {
  return (
    <Container>
      <Head>
        <title>WhatsApp 2.0</title>
      </Head>

      <Sidebar />

      <Welcome>
        <img
          src="https://upload.wikimedia.org/wikipedia/commons/6/6b/WhatsApp.svg"
          alt=""
          width={96}
          height={96}
        />
        <h1>WhatsApp 2.0</h1>
        <p>
          Pick a chat on the left, or start a new one with anyone&apos;s email
          address. Messages show up instantly for both of you.
        </p>
      </Welcome>
    </Container>
  );
}

const Container = styled.div`
  display: flex;
`;

const Welcome = styled.main`
  flex: 1;
  height: 100vh;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 40px;
  text-align: center;
  background-color: #f0f2f5;
  border-bottom: 6px solid #25d366;

  ${mobile} {
    display: none;
  }

  > img {
    opacity: 0.85;
  }

  > h1 {
    margin: 24px 0 12px;
    font-size: 32px;
    font-weight: 300;
    color: #41525d;
  }

  > p {
    max-width: 460px;
    margin: 0;
    color: #667781;
    line-height: 1.6;
  }
`;
