import { createRoot } from "react-dom/client";
import { App } from "@/components/App";
import { buildPreview, buildSampleReading } from "@/lib/template";
import type { Api } from "@/lib/types";

/** 서버 없이 화면만 보는 미리보기. 실제 컴포넌트와 사주 계산을 그대로 쓰고 API만 브라우저 안에서 흉내 낸다 */
const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));
const api: Api = {
  preview: async (input) => buildPreview(input),
  checkout: async () => ({
    ticket: "preview",
    orderId: "preview",
    orderName: "1:1 사주 풀이",
    amount: 3900,
    provider: "mock",
  }),
  confirm: async () => (await wait(500), { token: "preview" }),
  // 진짜 AI처럼 한 장씩 보낸다. 실제로는 이보다 오래 걸린다
  reading: async (input, _token, onDraft) => {
    const reading = buildSampleReading(input);
    for (let n = 1; n <= reading.chapters.length; n++) {
      await wait(n === 1 ? 1500 : 900);
      onDraft?.({ chapters: reading.chapters.slice(0, n), compare: reading.compare });
    }
    return { kind: "reading", reading };
  },
};

createRoot(document.getElementById("root")!).render(
  <App
    api={api}
    initial={{ name: "지훈", partner: { name: "서연", birth: { birth: "19980607", calendar: "solar", time: null } }, birth: "19970314", calendar: "solar", time: "08:20", gender: "M", concern: "썸 타는 사람이 답장이 점점 느려져. 내가 뭘 잘못한 걸까?" }}
  />,
);
