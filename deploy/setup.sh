#!/bin/bash
# AWS CloudShell에서 돌린다. 키를 물어보고 deploy/aws.yaml로 스택을 만들거나 고친다. 입력한 키는 화면에 안 보이고 AWS에만 저장된다
set -euo pipefail
export AWS_REGION=ap-northeast-2 AWS_PAGER=""
NAME=saju
RAW=https://raw.githubusercontent.com/scrawl-labs/fortune/claude/sharp-bohr-yhk98c/deploy/aws.yaml
umask 077
dir=$(mktemp -d); trap 'rm -rf "$dir"' EXIT
curl -fsSL "$RAW" -o "$dir/aws.yaml"

info() { aws cloudformation describe-stacks --stack-name "$NAME" --query "Stacks[0].$1" --output text; }
status=NEW
if out=$(info StackStatus 2>&1); then status=$out
elif ! grep -q "does not exist" <<<"$out"; then echo "$out"; exit 1; fi
if [ "$status" != NEW ] && [[ "$(info Description)" != "Saju group chat"* ]]; then
  echo "이 AWS 계정에 다른 용도의 '$NAME' 스택이 이미 있어요. 건드리지 않고 멈출게요."; exit 1
fi
if [ "$status" = ROLLBACK_COMPLETE ]; then
  echo "전에 만들다 실패한 흔적을 치우는 중..."
  aws cloudformation delete-stack --stack-name "$NAME"; aws cloudformation wait stack-delete-complete --stack-name "$NAME"; status=NEW
fi

params=()
# ask 이름 설명 형식 [숨김]. 이미 만든 스택이면 비워서 전에 넣은 값을 그대로 쓴다
ask() {
  local v
  while true; do
    if [ "${4:-}" = hide ]; then read -rsp "$2: " v </dev/tty; echo; else read -rp "$2: " v </dev/tty; fi
    v=$(sed -E "s/^[[:space:]]*([A-Z_]+=)?[\"']?//; s/[\"']?[[:space:]]*$//" <<<"$v")
    if [ -z "$v" ] && [ "$status" != NEW ]; then return; fi
    if [[ "$v" =~ $3 ]]; then params+=("$1=$v"); [ "${4:-}" = hide ] && echo "  받았어요 (${#v}자)"; return 0; fi
    echo "  형식이 달라요. 다시 붙여 넣어 주세요."
  done
}
echo; echo ".env.local에 있는 값을 하나씩 붙여 넣고 엔터를 누르세요. 키는 화면에 안 보여요."
[ "$status" = NEW ] || echo "그대로 둘 값은 그냥 엔터를 누르세요."
ask AnthropicApiKey "ANTHROPIC_API_KEY" '^sk-ant-.+' hide
ask DatabaseUrl "DATABASE_URL" '^postgres(ql)?://.+' hide
ask TossClientKey "TOSS_CLIENT_KEY" '^(test|live)_gck_.+' hide
ask TossSecretKey "TOSS_SECRET_KEY" '^(test|live)_gsk_.+' hide
ask InviteCode "초대 암호 (새로 정하기. 영어와 숫자 4자 이상)" '^[A-Za-z0-9_-]{4,}$'
if [ "$status" = NEW ]; then
  params+=("PaymentSecret=$(openssl rand -hex 32)")
  if aws iam list-open-id-connect-providers --output text | grep -q token.actions.githubusercontent.com; then params+=("CreateGitHubProvider=no"); fi
fi
printf '%s\n' "${params[@]+"${params[@]}"}" | python3 -c 'import json,sys; json.dump([l.rstrip("\n") for l in sys.stdin if l.strip()], open(sys.argv[1],"w"))' "$dir/params.json"

echo; echo "만드는 중... 5분쯤 걸려요. 창을 닫지 마세요."
args=(--stack-name "$NAME" --template-file "$dir/aws.yaml" --capabilities CAPABILITY_IAM --no-fail-on-empty-changeset)
[ "${#params[@]}" -eq 0 ] || args+=(--parameter-overrides "file://$dir/params.json")
if ! aws cloudformation deploy "${args[@]}"; then
  echo; echo "실패했어요. 아래 내용을 보내 주세요:"
  aws cloudformation describe-stack-events --stack-name "$NAME" --query "StackEvents[?contains(ResourceStatus,'FAILED')].[LogicalResourceId,ResourceStatusReason]" --output text | head -8
  exit 1
fi
of() { info "Outputs[?OutputKey=='$1'].OutputValue"; }
echo; echo "다 됐어요!"
echo; echo "1) GitHub 변수 AWS_ROLE_ARN에 넣을 값:"; of DeployRoleArn
echo; echo "2) 배포가 끝난 뒤 열 주소:"; echo "$(of Site)/?invite=초대암호"
