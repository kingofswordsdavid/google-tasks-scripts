#!/usr/bin/env node

/**
 * Google Tasks API 认证脚本
 * 首次运行时会打开浏览器获取授权，之后会保存token供后续使用
 */

const fs = require('fs');
const path = require('path');
const { google } = require('googleapis');

// 文件路径
const CREDENTIALS_PATH = path.join(__dirname, 'credentials.json');
const TOKEN_PATH = path.join(__dirname, 'token.json');

// 如果不存在credentials.json，提示用户
if (!fs.existsSync(CREDENTIALS_PATH)) {
  console.error('❌ 错误：找不到 credentials.json');
  console.error('请确保 credentials.json 文件存在于当前目录');
  process.exit(1);
}

// 加载客户端密钥
const credentials = JSON.parse(fs.readFileSync(CREDENTIALS_PATH));
const { client_secret, client_id, redirect_uris } = credentials.installed;

// 创建OAuth客户端
const oAuth2Client = new google.auth.OAuth2(
  client_id,
  client_secret,
  redirect_uris[0] || 'urn:ietf:wg:oauth:2.0:oob'
);

// 如果已有token，直接加载
if (fs.existsSync(TOKEN_PATH)) {
  const token = JSON.parse(fs.readFileSync(TOKEN_PATH));
  oAuth2Client.setCredentials(token);

  // 检查token是否过期
  if (oAuth2Client.isTokenExpiring()) {
    console.log('⚠️  Token即将过期，尝试刷新...');
    oAuth2Client.refreshAccessToken((err, tokens) => {
      if (err) {
        console.error('❌ 刷新token失败，需要重新授权');
        authorize();
      } else {
        oAuth2Client.setCredentials(tokens);
        fs.writeFileSync(TOKEN_PATH, JSON.stringify(tokens));
        console.log('✅ Token刷新成功！');
        console.log('你可以继续使用Google Tasks API了');
      }
    });
  } else {
    console.log('✅ Token有效！');
    console.log('你可以继续使用Google Tasks API了');
  }
} else {
  // 首次授权
  authorize();
}

function authorize() {
  console.log('\n📋 首次使用Google Tasks API，需要进行授权...');
  console.log('=====================================\n');

  // 生成授权URL
  const authUrl = oAuth2Client.generateAuthUrl({
    access_type: 'offline',  // 获取refresh token
    scope: ['https://www.googleapis.com/auth/tasks'],
  });

  console.log('1. 请打开以下链接进行授权：\n');
  console.log(authUrl);
  console.log('\n');

  console.log('2. 在浏览器中允许访问你的任务');
  console.log('\n');

  console.log('3. 授权成功后，会显示一个授权码');
  console.log('4. 将授权码复制并粘贴到下面\n');

  // 从命令行读取授权码
  const readline = require('readline');
  const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout,
  });

  rl.question('请输入授权码: ', (code) => {
    rl.close();
    oAuth2Client.getToken(code, (err, token) => {
      if (err) {
        console.error('\n❌ 获取token失败：', err.message);
        console.error('\n请检查：');
        console.error('1. 授权码是否正确复制');
        console.error('2. OAuth同意屏幕是否配置正确');
        console.error('3. Tasks API是否已启用\n');
        process.exit(1);
      }

      // 保存token
      oAuth2Client.setCredentials(token);
      fs.writeFileSync(TOKEN_PATH, JSON.stringify(token));

      console.log('\n✅ 授权成功！');
      console.log('✅ Token已保存到 token.json');
      console.log('\n现在你可以使用Google Tasks API了！');
      console.log('=====================================\n');
    });
  });
}

// 导出OAuth客户端供其他脚本使用
module.exports = { oAuth2Client, TOKEN_PATH };
