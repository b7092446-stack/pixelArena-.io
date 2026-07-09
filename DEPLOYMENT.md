# PixelArena Production Deployment Guide

## Server Requirements
- Ubuntu 22.04 LTS
- 4 vCPU / 8GB RAM minimum (recommend 8/16 for 1M pixels)
- 100GB NVMe SSD
- Docker + Docker Compose v2

## 1. Clone & Env
```bash
git clone https://github.com/yourorg/pixelarena.git /opt/pixelarena
cd /opt/pixelarena
cp backend/.env.example backend/.env
# EDIT: JWT_SECRET (openssl rand -hex 32), MONGODB_URI, REDIS, ETH_RPC_URL, CLOUDINARY, SMTP
```

## 2. SSL (Let's Encrypt)
```bash
sudo apt install certbot
sudo certbot certonly --standalone -d pixelarena.com -d www.pixelarena.com
sudo cp /etc/letsencrypt/live/pixelarena.com/fullchain.pem nginx/ssl/fullchain.pem
sudo cp /etc/letsencrypt/live/pixelarena.com/privkey.pem nginx/ssl/privkey.pem
```

## 3. Launch
```bash
docker-compose up -d --build
docker-compose logs -f api
# seed pixels (first time only)
docker-compose exec api npm run seed
```

Check: `curl https://pixelarena.com/health` or `https://pixelarena.com/api/v1/stats`

## 4. Admin first user
```bash
docker-compose exec api node src/scripts/createAdmin.js
# or register normally then:
docker-compose exec mongo mongosh -u pixelarena -p --eval "db.users.updateOne({email:'admin@pixelarena.com'},{\$set:{role:'admin'}})" pixelarena
```

## 5. PM2 (optional, bare-metal)
```bash
cd backend && npm ci --production
pm2 start ecosystem.config.js --env production
pm2 save && pm2 startup
```

## 6. Nginx / Cloudflare
- Use provided `nginx/pixelarena.conf`
- Cloudflare: proxy ON, SSL Full Strict, enable Turnstile, WAF rate limit
- Set real IP: `set_real_ip_from ...`

## 7. Backup
Cron daily 02:00 built-in:
- `mongodump` → `/backups`
- Sync to S3: configure `AWS_*` in .env
Restore: `mongorestore --drop`

## 8. Monitoring
- Logs: `/opt/pixelarena/backend/logs/*`
- PM2: `pm2 monit`
- Health: `https://pixelarena.com/health`
- Uptime Kuma recommended

## 9. Security Checklist
- [x] Change all secrets in .env
- [x] `NODE_ENV=production`
- [x] Mongo auth enabled, firewall 27017 closed
- [x] Redis password set, bind 127.0.0.1
- [x] HTTPS only, HSTS on
- [x] Rate limit via Nginx + Express
- [x] SENTRY_DSN configured
- [x] 2FA enabled for admin
- [x] Cloudflare WAF ON

## 10. Scaling
- API horizontal: increase PM2 instances / docker replicas
- Mongo: replica set 3 nodes, index {x:1,y:1} already built
- Redis: ElastiCache / cluster
- Images: Cloudinary CDN global
- Socket.IO: use Redis adapter for multi-node

Support: admin@pixelarena.com
