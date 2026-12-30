import type { Metadata } from "next";
import { OPERATOR, PRIVACY_DATE } from "@/lib/operator";

export const metadata: Metadata = { title: "개인정보처리방침 | 무슨 일 있어?" };

const TODO = <mark className="bg-[#fde9c8] px-1">출시 전에 채워야 해요</mark>;

/** 실제 동작을 그대로 적었다. 저장이나 결제 방식을 바꾸면 여기도 같이 고친다 */
export default function Privacy() {
  return (
    <main className="h-full overflow-y-auto">
      <article className="mx-auto max-w-[640px] px-5 pt-11 pb-24 leading-relaxed [&_dd]:mb-3 [&_dt]:font-semibold [&_h2]:mt-11 [&_h2]:mb-3 [&_h2]:text-xl [&_h2]:font-bold [&_p+p]:mt-2">
        <h1 className="text-[32px] leading-tight font-bold tracking-[-0.03em]">개인정보처리방침</h1>
        <p className="mt-4 text-soft">‘무슨 일 있어?’는 입력한 내용을 풀이에만 쓰고 데이터베이스에 저장하지 않습니다.</p>

        <h2>1. 무료 단톡방</h2>
        <p>고민, 이름, 성별, 생년월일, 태어난 시간은 이용자의 브라우저 안에서만 계산하며 서버로 보내지 않습니다. 새로고침하거나 창을 닫으면 사라집니다.</p>

        <h2>2. 1:1 풀이</h2>
        <p>결제 창에서 동의한 뒤 풀이를 요청할 때만 아래 정보를 서버로 보냅니다.</p>
        <dl className="mt-4">
          <dt>항목</dt><dd>고민, 이용자와 상대의 이름(별명), 성별, 생년월일, 태어난 시간</dd>
          <dt>목적</dt><dd>사주를 계산하고 1:1 풀이를 만들기</dd>
          <dt>기간</dt><dd>입력한 내용은 풀이를 만든 뒤 남기지 않습니다. 만든 풀이는 다시 불러올 수 있도록 서버 메모리에 최대 1시간 두고 지웁니다.</dd>
        </dl>

        <h2 id="overseas">3. 국외로 보내는 정보</h2>
        <p>1:1 풀이를 쓰는 데 미국 Anthropic의 AI를 이용합니다. 결제 창의 "개인정보 국외 이전 동의"에 체크한 경우에만 아래 내용으로 보냅니다.</p>
        <dl className="mt-4">
          <dt>받는 곳</dt><dd>Anthropic, PBC (문의: privacy@anthropic.com)</dd>
          <dt>국가</dt><dd>미국</dd>
          <dt>항목</dt><dd>고민, 이용자와 상대의 이름(별명), 생년월일로 계산한 사주, 캐릭터 호칭에 드러나는 이용자의 성별. 생년월일과 태어난 시간 원본은 보내지 않습니다.</dd>
          <dt>시기와 방법</dt><dd>1:1 풀이를 요청할 때 암호화된 인터넷 연결로 전송</dd>
          <dt>기간</dt><dd>Anthropic의 정책에 따라 보통 30일 안에 삭제됩니다. 이용 정책 위반을 확인하거나 법을 지키는 데 필요하면 더 오래 보관될 수 있습니다.</dd>
          <dt>거부하는 방법</dt><dd>결제 창에서 동의하지 않으면 됩니다. 1:1 풀이는 받을 수 없지만 무료 단톡방은 그대로 쓸 수 있습니다.</dd>
        </dl>

        <h2>4. 민감한 내용과 상대의 정보</h2>
        <p>고민에 건강이나 성생활처럼 민감한 내용은 되도록 적지 말아 주세요. 적으면 그 내용도 풀이를 만드는 데 쓰입니다.</p>
        <p>상대의 이름은 별명으로 적어도 되고, 생일은 건너뛸 수 있습니다. 상대의 정보는 풀이에만 쓰고 저장하지 않습니다.</p>
        <p>1:1 풀이는 만 14세 이상만 이용할 수 있습니다.</p>

        <h2>5. 자동으로 전해지는 정보</h2>
        <p>쿠키와 광고, 방문 분석 도구를 쓰지 않습니다. 글꼴을 불러올 때 IP 주소 같은 접속 정보가 Google과 jsDelivr에 전해질 수 있습니다.</p>

        <h2>6. 이용자의 권리와 문의</h2>
        <p>내 정보를 보거나, 고치거나, 지우거나, 처리를 멈추도록 요청할 수 있습니다. 저장한 정보가 없으면 없다고 알려 드립니다.</p>
        <dl className="mt-4">
          <dt>개인정보 보호책임자</dt><dd>{OPERATOR.name || TODO}</dd>
          <dt>이메일</dt><dd>{OPERATOR.email || TODO}</dd>
        </dl>
        <p>개인정보침해신고센터(118), 개인정보분쟁조정위원회(1833-6972)에서도 도움을 받을 수 있습니다.</p>

        <p className="mt-11 text-soft">시행일: {PRIVACY_DATE || TODO}</p>
      </article>
    </main>
  );
}
