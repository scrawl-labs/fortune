# 무슨 일 있어? (가칭)

사주를 보고 누나와 찐친이 같은 결론을 다른 말투로 말해 주는 연애 고민 단톡방. Next.js App Router, TypeScript, Tailwind.

## 실행

```bash
npm install
cp .env.example .env.local   # 키가 없어도 샘플 풀이로 끝까지 눌러볼 수 있다
npm run dev
npm test
```

`npm run preview:build`는 서버 없이 화면만 보는 정적 미리보기를 `out-preview/`에 만든다.

## 폴더

```
app/
  page.tsx                입력(고민, 나, 상대) → 단톡방 → 1:1
  privacy/                개인정보처리방침. 저장이나 결제 방식을 바꾸면 같이 고친다
  api/checkout, confirm/  주문 생성, 결제 승인, 열람권 발급
  r/, api/saved/          개인 링크로 저장된 풀이 다시 보기, 지우기
  api/vote/               1:1을 열기 전 "3,900원이면 들을래?" 답 세기. 숫자는 npm run votes로 본다
  api/reading/            열람권 확인 후 AI 한 번 호출
components/               화면. API는 props로 받아서 서버 구현을 모른다
lib/
  saju/calculate.ts       사주팔자 계산 (manseryeok 라이브러리를 아는 유일한 파일)
  saju/ilju.ts            60일주 정적 데이터
  saju/match.ts           두 사람 일주로 보는 간단 궁합
  saju/compare.ts         두 사주를 글자 단위로 비교 (겹치는 것, 엇갈리는 것, 합과 충)
  chapters.ts             유료 풀이 목차
  template.ts             고민 유형별 무료 대화, 개발용 샘플 풀이
  ai/reading.ts           프롬프트와 Claude 호출
  db.ts, orders.ts        Neon에 주문과 풀이 저장. 생년월일과 고민 원문은 넣지 않는다
  payment/                결제사 인터페이스 (결제 한 번으로 두 캐릭터 풀이를 다 본다), 토스페이먼츠, 목업, 열람권 서명
  care.ts                 폭력·자해 고민은 풀이 대신 상담 전화 안내
```

## 배포

CloudFront 뒤의 Lambda 하나에서 돌린다. 브랜치에 올리면 GitHub Actions가 시험을 돌리고 코드를 바꾼다.

처음 한 번만:

1. [AWS CloudShell](https://ap-northeast-2.console.aws.amazon.com/cloudshell/home?region=ap-northeast-2)에서 아래 한 줄을 돌리고 물어보는 키를 붙여 넣는다. 키는 AWS에만 저장되고 GitHub에는 넣지 않는다. 저장소를 비공개로 바꾸면 이 주소로 받을 수 없으니 `deploy/setup.sh`와 `aws.yaml`을 직접 올려야 한다.

   ```bash
   bash <(curl -fsSL https://raw.githubusercontent.com/scrawl-labs/fortune/claude/sharp-bohr-yhk98c/deploy/setup.sh)
   ```
2. 끝에 나온 값을 GitHub 저장소의 Settings > Secrets and variables > Actions > Variables에 `AWS_ROLE_ARN`으로 넣는다.
3. Actions의 "배포"에서 Run workflow를 누른다. 끝나면 1번 끝에 나온 주소로 연다.

도메인은 `saju.early-evening.com`을 쓴다. CloudShell에서 아래를 돌리고, 나온 DNS 기록 두 개를 도메인 관리 화면에 넣는다. 중간에 끊겨도 다시 돌리면 이어진다.

   ```bash
   bash <(curl -fsSL https://raw.githubusercontent.com/scrawl-labs/fortune/claude/sharp-bohr-yhk98c/deploy/domain.sh)
   ```

키나 초대 암호를 바꿀 때는 1번을 다시 돌리고, 그대로 둘 칸은 엔터만 누른다. 올라간 코드는 그대로 남는다.

- `/_next/static/*`만 캐시한다. 첫 화면은 초대받았는지에 따라 달라서 캐시하지 않는다.
- 배포할 브랜치를 바꾸면 `.github/workflows/deploy.yml`의 branches와 스택의 `GitHubSubject`를 같이 바꾼다.

## 출시 전에 할 일

- `INVITE_CODE`를 비워 1:1 풀이를 누구나 살 수 있게 한다. 지금은 무료 단톡방만 누구나 쓰고, 1:1은 초대 링크로 들어온 사람만 테스트 결제로 본다. 토스 심사에서 결제 화면을 봐야 하면 초대 링크를 준다.
- 처리방침을 법률 전문가에게 확인받는다. 내용을 고치면 `lib/operator.ts`의 시행일도 바꾼다. 무료 단톡방은 브라우저 안에서만 계산하고, 1:1 풀이는 결제 창에서 동의를 받는다. 상대는 직접 동의한 적이 없으므로 생일은 저장하지 않고, 이름이 들어간 풀이만 90일 보관한다. 이 부분도 같이 확인받는다.
- 배포 환경에 `DATABASE_URL`(Neon)과 `PAYMENT_SECRET`을 넣는다. `npm run check-db`로 연결을 확인한다.
- 토스 라이브 키로 바꾸기 전에 [배포 체크리스트](https://docs.tosspayments.com/guides/v2/deploy-checklist)를 확인하고, 결제 어드민에서 가상계좌를 끈다. 입금을 기다려야 해서 바로 풀이를 줄 수 없다.
- AI가 위험한 고민으로 걸러서 풀이를 안 준 결제(orders.status = care)는 자동으로 전액 취소하고 refunded_at을 남긴다. 취소에 실패하면 손님이 풀이를 다시 열 때 또 시도한다. refunded_at이 빈 care 주문이 있으면 토스 상점관리자에서 직접 취소한다.
- 유료 풀이에서는 이름, 사주, 고민이 Claude API로 전송된다. 생년월일 원본은 보내지 않는다.
- 시주는 서울 경도 보정(약 32분)을 적용했다. 보정하지 않는 앱과는 시주가 다를 수 있다.
