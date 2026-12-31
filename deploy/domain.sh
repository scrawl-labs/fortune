#!/bin/bash
# AWS CloudShell에서 돌린다. 인증서를 받아 사이트를 우리 도메인에 연결한다. 키는 묻지 않는다. 끊기면 다시 돌리면 이어진다
set -euo pipefail
export AWS_REGION=ap-northeast-2 AWS_PAGER=""
NAME=saju
DOMAIN=${1:-saju.early-evening.com}
RAW=https://raw.githubusercontent.com/scrawl-labs/fortune/claude/sharp-bohr-yhk98c/deploy/aws.yaml
dir=$(mktemp -d); trap 'rm -rf "$dir"' EXIT
curl -fsSL "$RAW" -o "$dir/aws.yaml"

info() { aws cloudformation describe-stacks --stack-name "$NAME" --query "Stacks[0].$1" --output text; }
[[ "$(info Description)" == "Saju group chat"* ]] || { echo "사이트 스택을 찾지 못했어요. deploy/setup.sh부터 돌려 주세요."; exit 1; }
# 전에 만든 스택에는 CdnDomain 출력이 없다
cdn=$(aws cloudfront get-distribution --id "$(aws cloudformation describe-stack-resource --stack-name "$NAME" --logical-resource-id Cdn --query StackResourceDetail.PhysicalResourceId --output text)" --query Distribution.DomainName --output text)

# CloudFront가 쓰는 인증서는 버지니아(us-east-1)에만 둘 수 있다
acm() { aws acm "$@" --region us-east-1 --output text; }
arn=$(acm list-certificates --certificate-statuses ISSUED PENDING_VALIDATION --query "CertificateSummaryList[?DomainName=='$DOMAIN'].CertificateArn | [0]")
if [ "$arn" = None ]; then arn=$(acm request-certificate --domain-name "$DOMAIN" --validation-method DNS --query CertificateArn); fi
cert() { acm describe-certificate --certificate-arn "$arn" --query "Certificate.$1"; }
record=None
for _ in $(seq 20); do
  record=$(cert "DomainValidationOptions[0].ResourceRecord.[Name,Value]")
  [[ "$record" == *acm-validations* ]] && break
  sleep 3
done
[[ "$record" == *acm-validations* ]] || { echo "인증서 기록이 아직 안 나왔어요. 1분 뒤에 다시 돌려 주세요."; exit 1; }
read -r key value <<<"$record"
zone=${DOMAIN#*.}
key=${key%.}

cat <<END

도메인($zone) 관리 화면의 DNS에 아래 두 개를 추가해 주세요. 원래 있던 기록은 건드리지 마세요.

1) 종류  CNAME
   이름  ${key%."$zone"}
   값    ${value%.}

2) 종류  CNAME
   이름  ${DOMAIN%."$zone"}
   값    $cdn

Cloudflare를 쓰면 두 개 모두 프록시를 끄고 "DNS 전용"(회색 구름)으로 하세요.
END

echo; echo "1번이 확인될 때까지 기다리는 중... 넣고 나서 보통 몇 분 걸려요."
echo "창이 꺼지면 같은 명령을 다시 돌리면 이어져요."
while status=$(cert Status); [ "$status" != ISSUED ]; do
  [ "$status" = PENDING_VALIDATION ] || { echo; echo "인증서를 못 받았어요: $status"; exit 1; }
  printf .; sleep 15
done
echo; echo "확인됐어요. 도메인을 연결하는 중... 5분쯤 걸려요."
if ! aws cloudformation deploy --stack-name "$NAME" --template-file "$dir/aws.yaml" --capabilities CAPABILITY_IAM --no-fail-on-empty-changeset \
  --parameter-overrides "Domain=$DOMAIN" "CertificateArn=$arn"; then
  echo; echo "실패했어요. 아래 내용을 보내 주세요:"
  aws cloudformation describe-stack-events --stack-name "$NAME" --query "StackEvents[?contains(ResourceStatus,'FAILED')].[LogicalResourceId,ResourceStatusReason]" --output text | head -8
  exit 1
fi
echo; echo "다 됐어요! https://$DOMAIN"
