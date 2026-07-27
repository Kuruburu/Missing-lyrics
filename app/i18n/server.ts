import { getResources, getT, initServerI18next } from "next-i18next/server";
import i18nConfig from "./config";

// Runs once per module load, before any getT() call in a Server Component.
initServerI18next(i18nConfig);

export { getResources, getT };
