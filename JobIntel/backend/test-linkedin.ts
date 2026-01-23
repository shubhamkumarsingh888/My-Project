#!/usr/bin/env ts-node
/**
 * LinkedIn Integration Test Script
 * Tests the LinkedIn scraper and job sync functionality
 */

import { linkedInJobService } from './services/linkedin';
import { linkedInScraper } from './services/linkedin/linkedinScraper';
import { linkedInTransformer } from './services/linkedin/jobTransformer';
import { logger } from './utils/logger';

async function testLinkedInScraper() {
  console.log('\n' + '='.repeat(60));
  console.log('Testing LinkedIn Scraper');
  console.log('='.repeat(60));

  try {
    const jobs = await linkedInScraper.query({
      keyword: 'JavaScript Developer',
      location: 'India',
      limit: 5,
    });

    console.log(`✅ Fetched ${jobs.length} jobs`);
    if (jobs.length > 0) {
      console.log('\nSample Job:');
      console.log(JSON.stringify(jobs[0], null, 2));
    }

    return jobs;
  } catch (error) {
    console.error('❌ Error:', error);
    throw error;
  }
}

async function testTransformer(rawJobs: any[]) {
  console.log('\n' + '='.repeat(60));
  console.log('Testing Job Transformer');
  console.log('='.repeat(60));

  try {
    const transformed = rawJobs.map((job) => linkedInTransformer.transformJob(job));

    console.log(`✅ Transformed ${transformed.length} jobs`);
    if (transformed.length > 0) {
      console.log('\nTransformed Job:');
      console.log(JSON.stringify(transformed[0], null, 2));
    }

    return transformed;
  } catch (error) {
    console.error('❌ Error:', error);
    throw error;
  }
}

async function testCaching() {
  console.log('\n' + '='.repeat(60));
  console.log('Testing Cache System');
  console.log('='.repeat(60));

  try {
    // First call - should fetch from LinkedIn
    console.log('First call (should fetch from LinkedIn)...');
    const start1 = Date.now();
    const jobs1 = await linkedInScraper.query({
      keyword: 'Python Developer',
      location: 'India',
      limit: 5,
    });
    const duration1 = Date.now() - start1;
    console.log(`✅ Fetched ${jobs1.length} jobs in ${duration1}ms`);

    // Second call - should use cache
    console.log('Second call (should use cache)...');
    const start2 = Date.now();
    const jobs2 = await linkedInScraper.query({
      keyword: 'Python Developer',
      location: 'India',
      limit: 5,
    });
    const duration2 = Date.now() - start2;
    console.log(`✅ Fetched ${jobs2.length} jobs in ${duration2}ms (cached)`);

    console.log(`\nCache improvement: ${duration1 / duration2}x faster`);
    console.log(`Cache size: ${linkedInScraper.getCacheSize()} entries`);
  } catch (error) {
    console.error('❌ Error:', error);
    throw error;
  }
}

async function testDatabaseSync() {
  console.log('\n' + '='.repeat(60));
  console.log('Testing Database Sync (requires MongoDB)');
  console.log('='.repeat(60));

  try {
    const result = await linkedInJobService.searchAndSyncJobs({
      keyword: 'React Developer',
      location: 'India',
      limit: 10,
      saveToDatabase: true,
    });

    console.log(`✅ Sync completed:`);
    console.log(`   - Fetched: ${result.total}`);
    console.log(`   - Saved: ${result.saved}`);
    console.log(`   - Source: ${result.source}`);

    return result;
  } catch (error) {
    console.error(
      '❌ Error (MongoDB may not be running):',
      error instanceof Error ? error.message : error
    );
  }
}

async function runAllTests() {
  try {
    console.log('\n🚀 Starting LinkedIn Integration Tests\n');

    // Test 1: Basic scraper
    const rawJobs = await testLinkedInScraper();

    // Test 2: Transformer
    await testTransformer(rawJobs);

    // Test 3: Caching
    await testCaching();

    // Test 4: Database sync (optional, requires MongoDB)
    await testDatabaseSync();

    console.log('\n' + '='.repeat(60));
    console.log('✅ All tests completed!');
    console.log('='.repeat(60) + '\n');
  } catch (error) {
    console.error('\n❌ Test suite failed:', error);
    process.exit(1);
  }
}

// Run tests
runAllTests().catch((error) => {
  console.error('Unexpected error:', error);
  process.exit(1);
});
