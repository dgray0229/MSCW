#!/usr/bin/env node

const fs = require('fs');
const path = require('path');

const failures = [];

if (process.env.EXPO_PUBLIC_GEMINI_API_KEY) {
  failures.push(
    'EXPO_PUBLIC_GEMINI_API_KEY: remove this value; EXPO_PUBLIC_* variables are embedded in the client bundle'
  );
}

const aiApiUrl = process.env.EXPO_PUBLIC_AI_API_URL || '';
if (aiApiUrl && !aiApiUrl.startsWith('https://')) {
  failures.push('EXPO_PUBLIC_AI_API_URL: production endpoints must use HTTPS');
}

function requireValue(name, validate, expected) {
  const value = process.env[name] || '';
  if (!value || !validate(value)) failures.push(`${name}: expected ${expected}`);
}

requireValue('EXPO_PUBLIC_RC_IOS_KEY', value => value.startsWith('appl_'), 'a RevenueCat iOS public SDK key beginning with appl_');
requireValue('EXPO_PUBLIC_RC_ANDROID_KEY', value => value.startsWith('goog_'), 'a RevenueCat Android public SDK key beginning with goog_');
requireValue(
  'EXPO_PUBLIC_RC_WEB_KEY',
  value => !value.startsWith('sk_') && !value.startsWith('test_'),
  'a RevenueCat Billing public web key'
);
function resolveFile(variable, fallback) {
  const configured = process.env[variable];
  return path.resolve(configured || fallback);
}

const iosConfig = resolveFile('GOOGLE_SERVICE_INFO_PLIST', 'GoogleService-Info.plist');
if (!fs.existsSync(iosConfig)) {
  failures.push('GOOGLE_SERVICE_INFO_PLIST: Firebase iOS configuration file is missing');
} else if (!fs.readFileSync(iosConfig, 'utf8').includes('REVERSED_CLIENT_ID')) {
  failures.push('GOOGLE_SERVICE_INFO_PLIST: file does not contain REVERSED_CLIENT_ID; re-download it after enabling Google Sign-In');
}

const androidConfig = resolveFile('GOOGLE_SERVICES_JSON', 'google-services.json');
if (!fs.existsSync(androidConfig)) {
  failures.push('GOOGLE_SERVICES_JSON: Firebase Android configuration file is missing');
} else {
  try {
    JSON.parse(fs.readFileSync(androidConfig, 'utf8'));
  } catch {
    failures.push('GOOGLE_SERVICES_JSON: file is not valid JSON');
  }
}

if (failures.length) {
  console.error('Production configuration is incomplete:\n');
  failures.forEach(failure => console.error(`- ${failure}`));
  process.exit(1);
}

console.log('Production configuration is complete and uses valid public client keys.');
