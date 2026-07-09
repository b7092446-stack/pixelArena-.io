const cron = require('node-cron');
const logger = require('../utils/logger');
const Transaction = require('../models/Transaction');
const { getConfirmations } = require('./blockchain');
const { getRedis } = require('../config/redis');

function startCronJobs() {
  // Verify pending confirmations every 2 min
  cron.schedule('*/2 * * * *', async () => {
    try {
      const pending = await Transaction.find({ status: 'confirming' }).limit(50);
      for (const tx of pending) {
        const conf = await getConfirmations(tx.txHash);
        if (conf > tx.confirmations) {
          tx.confirmations = conf;
          if (conf >= tx.requiredConfirmations) tx.status = 'confirmed';
          await tx.save({ validateBeforeSave: false });
          logger.info(`Tx ${tx.txHash} confirmations: ${conf}`);
        }
      }
    } catch (e) { logger.error('cron confirm: ' + e.message); }
  });

  // Cache warmup every minute
  cron.schedule('* * * * *', async () => {
    try {
      const redis = getRedis();
      await redis.del('stats:map'); // force refresh
    } catch(e){}
  });

  // Daily backup at 02:00
  cron.schedule('0 2 * * *', async () => {
    logger.info('Daily backup job triggered');
    // backup logic via script
  });

  logger.info('Cron jobs started');
}

module.exports = { startCronJobs };
