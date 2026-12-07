import { createMuiTheme } from "@material-ui/core/styles";

// WhatsApp-style greens for Material-UI components (buttons, inputs,
// progress indicators, dialogs).
const theme = createMuiTheme({
  palette: {
    primary: { main: "#00a884", dark: "#008069", contrastText: "#fff" },
    secondary: { main: "#25d366" },
  },
  typography: {
    fontFamily: [
      "-apple-system",
      "BlinkMacSystemFont",
      "Segoe UI",
      "Roboto",
      "Helvetica Neue",
      "sans-serif",
    ].join(","),
  },
});

export default theme;
