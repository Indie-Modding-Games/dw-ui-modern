import { createRoot } from "@adoriona/orion-react";
// The screens' sheets come after the theme they build on.
import "./styles/theme.css";
import "./styles/percent.css";
import { App } from "./App";

createRoot().render(<App />);
