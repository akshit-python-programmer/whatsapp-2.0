import { useState } from "react";
import { Button } from "@material-ui/core";
import styled from "styled-components";
import Head from "next/head";
import { auth, provider } from "../firebase.js";

// Closing the popup isn't an error worth showing.
const IGNORED_ERRORS = [
  "auth/popup-closed-by-user",
  "auth/cancelled-popup-request",
];

function Login() {
  const [error, setError] = useState(null);
  const [signingIn, setSigningIn] = useState(false);

  const signIn = async () => {
    setError(null);
    setSigningIn(true);
    try {
      await auth.signInWithPopup(provider);
    } catch (err) {
      setSigningIn(false);
      if (!IGNORED_ERRORS.includes(err.code)) {
        setError(err.message || "Sign in failed. Please try again.");
      }
    }
  };

  return (
    <Container>
      <Head>
        <title>Sign in · WhatsApp 2.0</title>
      </Head>

      <LoginContainer>
        <Logo
          src="https://upload.wikimedia.org/wikipedia/commons/6/6b/WhatsApp.svg"
          alt=""
        />
        <h1>WhatsApp 2.0</h1>
        <p>Chat in real time with anyone, using just their email address.</p>

        <SignInButton
          onClick={signIn}
          variant="contained"
          disabled={signingIn}
          size="large"
        >
          {signingIn ? "Signing in…" : "Sign in with Google"}
        </SignInButton>

        {error && <ErrorText role="alert">{error}</ErrorText>}
      </LoginContainer>
    </Container>
  );
}

export default Login;

const Container = styled.div`
  display: grid;
  place-items: center;
  min-height: 100vh;
  padding: 20px;
  background: linear-gradient(#00a884 0 220px, #f0f2f5 220px);
`;

const LoginContainer = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
  width: 100%;
  max-width: 420px;
  padding: 56px 40px;
  background-color: white;
  border-radius: 8px;
  box-shadow: 0 17px 50px 0 rgba(11, 20, 26, 0.19),
    0 12px 15px 0 rgba(11, 20, 26, 0.24);

  > h1 {
    margin: 0 0 8px;
    font-size: 26px;
    font-weight: 500;
    color: #41525d;
  }

  > p {
    margin: 0 0 32px;
    color: #667781;
    line-height: 1.5;
  }
`;

const Logo = styled.img`
  height: 120px;
  width: 120px;
  margin-bottom: 24px;
`;

const SignInButton = styled(Button)`
  &&& {
    background-color: #00a884;
    color: white;
    text-transform: none;
    font-size: 16px;
    padding: 10px 28px;
    border-radius: 24px;
  }

  &&&:hover {
    background-color: #008069;
  }

  &&&:disabled {
    opacity: 0.7;
  }
`;

const ErrorText = styled.p`
  &&& {
    margin: 20px 0 0;
    color: #d32f2f;
    font-size: 14px;
  }
`;
