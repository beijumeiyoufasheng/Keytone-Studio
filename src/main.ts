import { KeytoneApp } from "./app";
import "./styles.css";

const root = document.querySelector<HTMLElement>("#app");

if (!root) {
  throw new Error("Missing #app root.");
}

new KeytoneApp(root).mount();
