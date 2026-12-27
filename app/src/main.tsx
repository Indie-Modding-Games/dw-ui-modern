import { createRoot } from "@adoriona/orion-react";
// The screens' sheets come after the theme they build on.
import "./styles/theme.css";
import { App } from "./App";
import { followSkin } from "./skins/follow";

followSkin();

createRoot().render(<App />);
