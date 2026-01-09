#!/usr/bin/env node

const fs = require('fs');
const path = require('path');
const { google } = require('googleapis');

const CREDENTIALS_PATH = path.join(__dirname, 'credentials.json');
const TOKEN_PATH = path.join(__dirname, 'token.json');

const credentials = JSON.parse(fs.readFileSync(CREDENTIALS_PATH));
const { client_secret, client_id, redirect_uris } = credentials.installed;

const oAuth2Client = new google.auth.OAuth2(
  client_id,
  client_secret,
  redirect_uris[0] || 'urn:ietf:wg:oauth:2.0:oob'
);

const CODE = '4/1ATX87lO9qyj7Uu3L-CnCGScLiF9jKDxXRCWDwk8AQL7sLZqfbzM-EpM7veg';

console.log('🔄 正在交换授权码...');

oAuth2Client.getToken(CODE, (err, token) => {
  if (err) {
    console.error('❌ 获取token失败：', err.message);
    process.exit(1);
  }

  oAuth2Client.setCredentials(token);
  fs.writeFileSync(TOKEN_PATH, JSON.stringify(token));

  console.log('✅ 授权成功！');
  console.log('✅ Token已保存到 token.json');
  console.log('\n🎉 现在你可以使用Google Tasks API了！');
  console.log('=====================================\n');

  // 测试一下API是否工作
  console.log('🧪 测试API连接...');
  const tasks = google.tasks({ version: 'v1', auth: oAuth2Client });

  tasks.tasklists.list((err, res) => {
    if (err) {
      console.error('❌ API测试失败：', err.message);
    } else {
      const lists = res.data.items || [];
      console.log(`✅ API连接成功！你有 ${lists.length} 个任务列表：`);
      lists.forEach(list => {
        console.log(`   - ${list.title}`);
      });
    }
  });
});
