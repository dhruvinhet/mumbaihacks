#!/usr/bin/env tsx
/**
 * Test AI review generation
 */

import * as fs from 'fs';
import * as path from 'path';

// Load environment variables
function loadEnvFile() {
  try {
    const envPath = path.join(__dirname, '../backend/.env');
    const envContent = fs.readFileSync(envPath, 'utf8');
    envContent.split('\n').forEach(line => {
      const match = line.match(/^([^=:#]+)=(.*)$/);
      if (match) {
        const key = match[1].trim();
        const value = match[2].trim();
        process.env[key] = value;
      }
    });
  } catch (error) {
    console.warn('⚠️  Could not load backend/.env file');
  }
}

loadEnvFile();

const GEMINI_API_URL = 'https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent';

async function testAIGeneration() {
  const apiKey = process.env.GEMINI_API_KEY;
  
  if (!apiKey) {
    console.error('❌ GEMINI_API_KEY not found in backend/.env');
    process.exit(1);
  }

  console.log('🤖 Testing Gemini AI review generation...\n');

  const prompt = `Generate 5 realistic customer reviews for an Indian MSME manufacturing business.
  
  Return ONLY a valid JSON array (no markdown, no explanations):
  [
    {
      "customerName": "string (Indian name)",
      "rating": number (1-5),
      "comment": "string (detailed authentic comment)",
      "serviceQuality": number (1-5),
      "deliveryTimeliness": number (1-5),
      "communication": number (1-5),
      "valueForMoney": number (1-5),
      "verified": boolean
    }
  ]`;

  try {
    console.log('📡 Calling Gemini API...');
    const response = await fetch(`${GEMINI_API_URL}?key=${apiKey}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{ parts: [{ text: prompt }] }],
        generationConfig: {
          temperature: 0.9,
          maxOutputTokens: 2048,
        },
      }),
    });

    if (!response.ok) {
      throw new Error(`API failed: ${response.status} ${response.statusText}`);
    }

    const data = await response.json();
    const text = data.candidates?.[0]?.content?.parts?.[0]?.text || '';
    
    console.log('✅ Response received!\n');
    console.log('Raw response:');
    console.log(text);
    console.log('\n' + '='.repeat(80) + '\n');
    
    // Extract JSON
    const jsonMatch = text.match(/```(?:json)?\s*(\[[\s\S]*?\])\s*```/) || text.match(/(\[[\s\S]*?\])/);
    const jsonText = jsonMatch ? jsonMatch[1] : text;
    
    const reviews = JSON.parse(jsonText);
    console.log(`✅ Successfully parsed ${reviews.length} reviews:\n`);
    
    reviews.forEach((review: any, index: number) => {
      console.log(`${index + 1}. ${review.customerName} - ${review.rating}/5 ⭐`);
      console.log(`   "${review.comment}"`);
      console.log(`   Quality: ${review.serviceQuality}, Delivery: ${review.deliveryTimeliness}, Communication: ${review.communication}, Value: ${review.valueForMoney}`);
      console.log('');
    });
    
    console.log('🎉 AI generation working perfectly!');
    
  } catch (error) {
    console.error('❌ Error:', error);
    process.exit(1);
  }
}

testAIGeneration();
