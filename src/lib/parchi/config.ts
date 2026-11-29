// App configuration read at build time. Everything is optional: with no .env the app runs in Demo Mode.
const flag = import.meta.env["VITE_DEMO_MODE"];
export const DEMO_MODE = flag === undefined || flag === "" ? true : flag !== "false";
