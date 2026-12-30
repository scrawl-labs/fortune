import type { NextConfig } from "next";

const config: NextConfig = {
  // DATABASE_URL이 없을 때 쓰는 개발용 DB. 묶지 않고 node_modules에서 바로 읽는다
  serverExternalPackages: ["@electric-sql/pglite"],
};
export default config;
