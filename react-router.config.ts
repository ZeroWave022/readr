import type { Config } from "@react-router/dev/config";

export default {
  // Server-side rendering is enabled by default.
  // Disable it because we have a separate backend server
  ssr: false,
  basename: "/project2/",
} satisfies Config;
