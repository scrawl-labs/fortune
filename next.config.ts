import type { NextConfig } from "next";

const config: NextConfig = {
  // Lambda에 올릴 때만 필요한 파일을 한 폴더에 모은다
  output: process.env.STANDALONE === "1" ? "standalone" : undefined,
  // DATABASE_URL이 없을 때 쓰는 개발용 DB. 묶지 않고 node_modules에서 바로 읽는다
  serverExternalPackages: ["@electric-sql/pglite"],
};
export default config;
