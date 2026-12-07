import "../styles/globals.css";
import { useAuthState } from "react-firebase-hooks/auth";
import { auth, db } from "../firebase.js";
import Login from "./login.js";
import Loading from "../components/loading.js";
import { useEffect } from "react";
import firebase from "firebase";
import { ThemeProvider } from "@material-ui/core/styles";
import theme from "../styles/theme.js";

function MyApp({ Component, pageProps }) {
  const [user, loading] = useAuthState(auth);

  useEffect(() => {
    if (user) {
      db.collection("users").doc(user.uid).set(
        {
          email: user.email,
          lastSeen: firebase.firestore.FieldValue.serverTimestamp(),
          photoURL: user.photoURL,
        },
        { merge: true }
      );
    }
  }, [user]);

  let page;
  if (loading) page = <Loading />;
  else if (!user) page = <Login />;
  else page = <Component {...pageProps} />;

  return <ThemeProvider theme={theme}>{page}</ThemeProvider>;
}

export default MyApp;
