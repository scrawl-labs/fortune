"use client";

import { httpApi } from "@/lib/api-client";
import { App } from "./App";

export function Home({ soon }: { soon: boolean }) {
  return <App api={httpApi} soon={soon} />;
}
