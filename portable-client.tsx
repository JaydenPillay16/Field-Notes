import "./client-styles.css";
import { mountApp } from "./browser-app";

const root = document.getElementById("root");
if (root) mountApp(root);
