#!/usr/bin/env bash
set -uo pipefail
BASE=${BASE_URL:-http://localhost:3000}
ADMIN_EMAIL=${ADMIN_EMAIL:-admin@velmax.local}
ADMIN_PASSWORD=${ADMIN_PASSWORD:-VelmaxAdmin@2026!}
SMOKE_IP="198.51.100.$(( $$ % 250 + 1 ))"
TMP="${TMPDIR:-/tmp}/velmax-smoke"
rm -rf "$TMP"
mkdir -p "$TMP"
PASS=0
FAIL=0

check() {
  local label=$1 expected=$2 actual=$3
  if [[ "$actual" == "$expected" ]]; then
    echo "PASS $label ($actual)"
    PASS=$((PASS + 1))
  else
    echo "FAIL $label expected=$expected actual=$actual"
    FAIL=$((FAIL + 1))
  fi
}

field() {
  node -e "const fs=require('fs');let d=JSON.parse(fs.readFileSync('$TMP/body','utf8'));for(const k of '$1'.split('.'))d=d?.[k];console.log(d===undefined||d===null?'':String(d))"
}

req() {
  local method=$1 path=$2 jar=${3:-} data=${4:-}
  local args=(-sS -o "$TMP/body" -w '%{http_code}' --max-time 90 -X "$method" -H "X-Forwarded-For: $SMOKE_IP")
  [[ -n "$jar" ]] && args+=(-b "$jar" -c "$jar")
  if [[ -n "$data" ]]; then args+=(-H 'Content-Type: application/json' --data "$data"); fi
  curl "${args[@]}" "$BASE$path"
}

token_for() {
  node -e "const {loadEnvConfig}=require('@next/env');loadEnvConfig(process.cwd());const {PrismaClient}=require('@prisma/client');const p=new PrismaClient();(async()=>{const u=await p.user.findUnique({where:{email:process.argv[1]}});if(!u)return;const t=await p.verificationToken.findFirst({where:{userId:u.id,type:process.argv[2],usedAt:null,expiresAt:{gt:new Date()}},orderBy:{createdAt:'desc'}});if(t)console.log(t.token);await p.\$disconnect()})().catch(e=>{console.error(e);process.exit(1)})" "$1" "$2"
}

# ── Anonymous catalogue ────────────────────────────────────────────────────────
check "home page" 200 "$(req GET /)"
check "shop page" 200 "$(req GET /shop)"
check "search page" 200 "$(req GET '/search?q=sony')"
check "product detail page" 200 "$(req GET "/product/$(curl -sS "$BASE/api/products?limit=1" | node -e "let d='';process.stdin.on('data',c=>d+=c).on('end',()=>console.log(JSON.parse(d).items[0].slug))")")"
check "products API" 200 "$(req GET '/api/products?sort=price_asc&limit=5')"
check "suggest API" 200 "$(req GET '/api/products/suggest?q=sony')"
check "suggestions returned" true "$(node -e "const d=JSON.parse(require('fs').readFileSync('$TMP/body'));console.log(String(d.suggestions.length>0))")"
check "categories API" 200 "$(req GET /api/categories)"
check "brands API" 200 "$(req GET /api/brands)"
check "unauthenticated admin API blocked" 403 "$(req GET /api/admin/products)"
check "unauthenticated admin page redirect" 307 "$(req GET /admin)"

# ── Signup, verification, password reset ──────────────────────────────────────
STAMP=$(date +%s)
EMAIL="smoke-${STAMP}@example.com"
SIGNUP_BODY="{\"name\":\"Smoke Tester\",\"email\":\"$EMAIL\",\"phone\":\"9876543210\",\"password\":\"SmokePass1\",\"confirmPassword\":\"SmokePass1\",\"acceptTerms\":true}"
check "signup" 201 "$(req POST /api/auth/signup "$TMP/signup.jar" "$SIGNUP_BODY")"
VERIFY_TOKEN=$(token_for "$EMAIL" EMAIL_VERIFY)
check "dev verification token issued" true "$(node -e "console.log(String('$VERIFY_TOKEN'.length>10))")"
check "email verification" 200 "$(req POST /api/auth/verify-email "" "{\"token\":\"$VERIFY_TOKEN\"}")"
check "forgot password" 200 "$(req POST /api/auth/forgot-password "" "{\"email\":\"$EMAIL\"}")"
RESET_TOKEN=$(token_for "$EMAIL" PASSWORD_RESET)
check "dev reset token issued" true "$(node -e "console.log(String('$RESET_TOKEN'.length>10))")"
check "password reset" 200 "$(req POST /api/auth/reset-password "" "{\"token\":\"$RESET_TOKEN\",\"password\":\"NewSmoke1\",\"confirmPassword\":\"NewSmoke1\"}")"

# ── Customer session: wishlist, cart, checkout, orders ────────────────────────
check "login after reset" 200 "$(req POST /api/auth/login "$TMP/user.jar" "{\"email\":\"$EMAIL\",\"password\":\"NewSmoke1\"}")"
check "login redirect target" /account "$(field redirect)"
check "account page" 200 "$(req GET /account "$TMP/user.jar")"
check "customer denied admin API" 403 "$(req GET /api/admin/products "$TMP/user.jar")"

PRODUCT_ID=$(curl -sS "$BASE/api/products?limit=100" | node -e "let d='';process.stdin.on('data',c=>d+=c).on('end',()=>{const items=JSON.parse(d).items.filter(x=>x.stock>=5&&x.price>=9999);items.sort((a,b)=>b.stock-a.stock);console.log(items[0].id)})")
check "wishlist add" 201 "$(req POST /api/wishlist "$TMP/user.jar" "{\"productId\":\"$PRODUCT_ID\"}")"
check "wishlist saved flag" true "$(field saved)"
check "wishlist list" 200 "$(req GET /api/wishlist "$TMP/user.jar")"
check "wishlist contains product" true "$(node -e "const d=JSON.parse(require('fs').readFileSync('$TMP/body'));console.log(String(d.items.some(i=>i.id==='$PRODUCT_ID')))")"
check "wishlist remove" 200 "$(req POST /api/wishlist "$TMP/user.jar" "{\"productId\":\"$PRODUCT_ID\"}")"
check "wishlist removed flag" false "$(field saved)"

check "cart add" 201 "$(req POST /api/cart "$TMP/user.jar" "{\"productId\":\"$PRODUCT_ID\",\"quantity\":1}")"
check "cart item count" 1 "$(req GET /api/cart "$TMP/user.jar" >/dev/null; field cart.itemCount)"
check "coupon apply" 200 "$(req POST /api/cart/coupon "$TMP/user.jar" '{"code":"VELMAX10"}')"
check "coupon discount positive" true "$(node -e "const d=JSON.parse(require('fs').readFileSync('$TMP/body'));console.log(String(d.cart.discount>0))")"
check "cart quantity update" 200 "$(req PATCH "/api/cart/$PRODUCT_ID" "$TMP/user.jar" '{"quantity":2}')"
check "cart item count after update" 2 "$(field cart.itemCount)"
check "coupon remove" 200 "$(req DELETE /api/cart/coupon "$TMP/user.jar")"
ADDRESS='{"fullName":"Smoke Tester","phone":"9876543210","line1":"12 Test Street","city":"New Delhi","state":"Delhi","postalCode":"110001","country":"India"}'
check "checkout quote" 200 "$(req POST /api/checkout/quote "$TMP/user.jar" "${ADDRESS%,*},\"paymentMethod\":\"COD\"}")"

check "unconfigured Razorpay rejected" 503 "$(req POST /api/orders "$TMP/user.jar" "${ADDRESS%,*},\"paymentMethod\":\"RAZORPAY\"}")"
check "unconfigured Stripe rejected" 503 "$(req POST /api/orders "$TMP/user.jar" "${ADDRESS%,*},\"paymentMethod\":\"STRIPE\"}")"
check "COD order created" 201 "$(req POST /api/orders "$TMP/user.jar" "${ADDRESS%,*},\"paymentMethod\":\"COD\"}")"
check "COD payment status" COD_PENDING "$(field order.paymentStatus)"
ORDER_ID=$(field order.id)
check "cart cleared after order" 0 "$(req GET /api/cart "$TMP/user.jar" >/dev/null; field cart.itemCount)"
check "order list" 200 "$(req GET /api/orders "$TMP/user.jar")"
check "order detail API" 200 "$(req GET "/api/orders/$ORDER_ID" "$TMP/user.jar")"
check "order tracking page" 200 "$(req GET "/account/orders/$ORDER_ID" "$TMP/user.jar")"
check "invoice" 200 "$(req GET "/api/orders/$ORDER_ID/invoice" "$TMP/user.jar")"
check "fake payment signature rejected" 400 "$(req POST /api/payments/razorpay/verify "$TMP/user.jar" '{"razorpayOrderId":"order_fake","razorpayPaymentId":"pay_fake","razorpaySignature":"bad"}')"
check "order cancellation" 200 "$(req POST "/api/orders/$ORDER_ID/cancel" "$TMP/user.jar" '{"reason":"Smoke test cancellation"}')"
check "order status after cancel" CANCELLED "$(field order.status)"
check "logout" 200 "$(req POST /api/auth/logout "$TMP/user.jar")"
check "account blocked after logout" 307 "$(req GET /account "$TMP/user.jar")"

# ── Admin session: dashboard and management APIs ──────────────────────────────
check "admin login" 200 "$(req POST /api/auth/login "$TMP/admin.jar" "{\"email\":\"$ADMIN_EMAIL\",\"password\":\"$ADMIN_PASSWORD\"}")"
check "admin redirect target" /admin "$(field redirect)"
for page in /admin /admin/products /admin/orders /admin/customers /admin/coupons /admin/banners /admin/reviews /admin/newsletter /admin/settings /admin/logs; do
  check "admin page $page" 200 "$(req GET "$page" "$TMP/admin.jar")"
done
for api in /api/admin/analytics /api/admin/products /api/admin/orders /api/admin/customers /api/admin/coupons /api/admin/banners /api/admin/reviews /api/admin/newsletter /api/admin/settings /api/admin/logs; do
  check "admin API $api" 200 "$(req GET "$api" "$TMP/admin.jar")"
done

CATEGORY_ID=$(curl -sS "$BASE/api/categories" | node -e "let d='';process.stdin.on('data',c=>d+=c).on('end',()=>console.log(JSON.parse(d).categories[0].id))")
BRAND_ID=$(curl -sS "$BASE/api/brands" | node -e "let d='';process.stdin.on('data',c=>d+=c).on('end',()=>console.log(JSON.parse(d).brands[0].id))")
PRODUCT_PAYLOAD="{\"name\":\"Smoke Test Product\",\"description\":\"A temporary product created by the automated smoke test suite.\",\"sku\":\"SMOKE-$STAMP\",\"price\":999,\"stock\":5,\"categoryId\":\"$CATEGORY_ID\",\"brandId\":\"$BRAND_ID\",\"images\":[{\"url\":\"https://example.com/smoke.jpg\",\"sortOrder\":0}],\"tags\":[],\"keywords\":[],\"specs\":{},\"variants\":[]}"
check "admin product create" 201 "$(req POST /api/admin/products "$TMP/admin.jar" "$PRODUCT_PAYLOAD")"
NEW_PRODUCT_ID=$(field product.id)
PATCH_PAYLOAD="{\"name\":\"Smoke Test Product\",\"description\":\"A temporary product created by the automated smoke test suite.\",\"sku\":\"SMOKE-$STAMP\",\"price\":999,\"stock\":8,\"categoryId\":\"$CATEGORY_ID\",\"brandId\":\"$BRAND_ID\",\"images\":[{\"url\":\"https://example.com/smoke.jpg\",\"sortOrder\":0}],\"tags\":[],\"keywords\":[],\"specs\":{},\"variants\":[]}"
check "admin product update" 200 "$(req PATCH "/api/admin/products/$NEW_PRODUCT_ID" "$TMP/admin.jar" "$PATCH_PAYLOAD")"
check "inventory synced to new stock" 8 "$(field product.stock)"
check "admin product delete" 200 "$(req DELETE "/api/admin/products/$NEW_PRODUCT_ID" "$TMP/admin.jar")"

echo ""
echo "Smoke result: $PASS passed, $FAIL failed"
[[ $FAIL -eq 0 ]]
