"use client";

import { httpApi } from "@/lib/api-client";
import { App } from "./App";

export function Home({ pollPrice }: { pollPrice?: number }) {
  return <App api={httpApi} pollPrice={pollPrice} />;
}
