import { useState } from "react";
import {
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogContentText,
  DialogTitle,
  TextField,
} from "@material-ui/core";
import * as EmailValidator from "email-validator";

// Asks for the other person's email. onSubmit receives a normalized address
// and may return an error message to show instead of closing.
function NewChatDialog({ open, onClose, onSubmit }) {
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const close = () => {
    setEmail("");
    setError("");
    setBusy(false);
    onClose();
  };

  const submit = async (e) => {
    e.preventDefault();
    const normalized = email.trim().toLowerCase();
    if (!EmailValidator.validate(normalized)) {
      setError("Enter a valid email address.");
      return;
    }
    setBusy(true);
    try {
      const problem = await onSubmit(normalized);
      if (problem) {
        setError(problem);
        setBusy(false);
      } else {
        close();
      }
    } catch (err) {
      setError(err.message || "Couldn't start the chat. Please try again.");
      setBusy(false);
    }
  };

  return (
    <Dialog open={open} onClose={close} fullWidth maxWidth="xs">
      <form onSubmit={submit} noValidate>
        <DialogTitle>New chat</DialogTitle>
        <DialogContent>
          <DialogContentText>
            Enter the email address of the person you want to chat with.
          </DialogContentText>
          <TextField
            id="new-chat-email"
            autoFocus
            fullWidth
            type="email"
            label="Email address"
            value={email}
            onChange={(e) => {
              setEmail(e.target.value);
              setError("");
            }}
            error={!!error}
            helperText={error || " "}
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={close}>Cancel</Button>
          <Button
            type="submit"
            color="primary"
            disabled={busy || !email.trim()}
          >
            Start chat
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  );
}

export default NewChatDialog;
