# PixelArena API Documentation v1

Base URL: `https://pixelarena.com/api/v1`

Auth: `Authorization: Bearer <accessToken>`

---

## Auth

POST `/auth/register`
```json
{ "username":"ali", "email":"a@x.com", "password":"XXXXXXXX" }
```

POST `/auth/login`
POST `/auth/wallet-login` { address, signature, message }
POST `/auth/refresh`
POST `/auth/logout`
POST `/auth/forgot-password`
PUT `/auth/reset-password/:token`
GET `/auth/verify-email?token=...`
GET `/auth/me` [Auth]

---

## Pixels

GET `/pixels?x1=0&y1=0&x2=99&y2=99&team=football&sold=false`
GET `/pixels/stats/map` → { total:1000000, sold, available }
GET `/pixels/leaderboard`
GET `/pixels/my` [Auth]
GET `/pixels/:x/:y`
PATCH `/pixels/:x/:y` [Auth Owner] { title, description, link }

---

## Payment (USDT ERC20)

POST `/payment/verify` [Auth]
```json
{
  "txHash": "0x...",
  "wallet": "0x...",
  "pixels": [{"x":12,"y":34},{"x":13,"y":34}]
}
```
Response 201:
```json
{ "success": true, "data": { "pixels": 2, "amount": 2, "confirmations": 14, "confirmed": true } }
```

GET `/payment/status/:txHash` [Auth]
GET `/payment/my-transactions` [Auth]

Recipient: `0x98598Caa0F0b67D32503DA73c3719C3514C12643`
Token: USDT `0xdAC17F958D2ee523a2206206994597C13D831ec7`
Price: 1 USDT / pixel
Confirmations required: 12

---

## Upload

POST `/upload/pixel/:x/:y` [Auth] multipart/form-data `image`
Accept: PNG, JPEG, WEBP, GIF ≤10MB
Returns Cloudinary secure_url + thumbnail

---

## Wallet

GET `/wallet/balance/:address`
POST `/wallet/connect` [Auth]
GET `/wallet/supported`

---

## Search

GET `/search?q=ali&type=user|pixel|wallet`

---

## Users

PUT `/users/profile` [Auth]
PUT `/users/settings` [Auth]

---

## Notifications

GET `/notifications` [Auth]
PATCH `/notifications/:id/read` [Auth]

---

## Admin

All `/admin/*` require role=admin

GET `/admin/dashboard`
GET `/admin/users`
PATCH `/admin/users/:id/ban`
GET `/admin/transactions`

---

Rate Limits: API 300/15min, Auth 20/15min, Payment 10/min
Errors: { success:false, message:"..." }
