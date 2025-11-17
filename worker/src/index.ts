import dotenv from 'dotenv';
import { PrismaClient } from '@prisma/client';
import { AlertEvaluator } from './evaluator';

dotenv.config();

const prisma = new PrismaClient();
const evaluator = new AlertEvaluator();

const INTERVAL_MINUTES = parseInt(process.env.ALERT_CHECK_INTERVAL_MINUTES || '5', 10);
const INTERVAL_MS = INTERVAL_MINUTES * 60 * 1000;

async function main() {
  console.log('🚀 Alert Worker starting...');
  console.log(`⏰ Checking alerts every ${INTERVAL_MINUTES} minutes`);

  // Run immediately on startup
  await runEvaluation();

  // Then run on interval
  setInterval(async () => {
    await runEvaluation();
  }, INTERVAL_MS);
}

async function runEvaluation() {
  try {
    console.log(`\n[${new Date().toISOString()}] Starting alert evaluation...`);
    const results = await evaluator.evaluateAllAlerts();
    console.log(`✅ Evaluated ${results.total} alerts`);
    console.log(`   - Triggered: ${results.triggered}`);
    console.log(`   - Not Triggered: ${results.notTriggered}`);
    console.log(`   - Errors: ${results.errors}`);
  } catch (error) {
    console.error('❌ Error during evaluation:', error);
  }
}

// Graceful shutdown
process.on('SIGTERM', async () => {
  console.log('Received SIGTERM, shutting down gracefully...');
  await prisma.$disconnect();
  process.exit(0);
});

process.on('SIGINT', async () => {
  console.log('Received SIGINT, shutting down gracefully...');
  await prisma.$disconnect();
  process.exit(0);
});

main().catch(async (error) => {
  console.error('Fatal error:', error);
  await prisma.$disconnect();
  process.exit(1);
});

