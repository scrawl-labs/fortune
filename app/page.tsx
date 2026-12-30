"use client";

import { App } from "@/components/App";
import { httpApi } from "@/lib/api-client";

export default function Page() {
  return <App api={httpApi} />;
}
