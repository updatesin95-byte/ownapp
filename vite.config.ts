import tailwindcss from "@tailwindcss/vite";
import { attachChat } from "./chat-server.mjs";
export default {
  plugins: [
    tailwindcss(),
    {
      name: "local-chat",
      configureServer: attachChat,
      configurePreviewServer: attachChat,
    },
  ],
};
