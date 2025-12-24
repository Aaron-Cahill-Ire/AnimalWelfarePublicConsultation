/**
 * Test script for Claude API connection
 * 
 * Run with: node test-api.mjs
 */

import Anthropic from '@anthropic-ai/sdk';

import dotenv from 'dotenv';
dotenv.config();

// Get API key from .env file
const API_KEY = process.env.VITE_CLAUDE_API_KEY;

if (!API_KEY) {
  console.error('❌ No API key found! Add VITE_CLAUDE_API_KEY to your .env file');
  process.exit(1);
}

console.log('🔑 API Key (first 20 chars):', API_KEY.substring(0, 20) + '...');
console.log('📡 Testing Claude API connection...\n');

async function testApi() {
  try {
    const anthropic = new Anthropic({
      apiKey: API_KEY,
    });

    console.log('✅ Anthropic client created successfully');
    console.log('📤 Sending test message...\n');

    const response = await anthropic.messages.create({
      model: 'claude-sonnet-4-20250514',
      max_tokens: 100,
      messages: [
        { role: 'user', content: 'Say "Hello from Claude!" and nothing else.' }
      ],
    });

    console.log('✅ API Response received!');
    console.log('📨 Response:', response.content[0].text);
    console.log('\n🎉 API is working correctly!');
    
  } catch (error) {
    console.error('❌ API Error:', error.message);
    console.error('Status:', error.status);
    console.error('Full error:', error);
  }
}

testApi();


