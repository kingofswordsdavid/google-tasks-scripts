#!/usr/bin/env node

const { addTask } = require('./tasks-api');

async function test() {
  console.log('🧪 测试：添加任务到"3小时内搞定"列表...\n');

  try {
    // 先获取任务列表ID
    const { getTaskLists } = require('./tasks-api');
    const lists = await getTaskLists();

    // 找到"3小时内搞定"列表
    const targetList = lists.find(l => l.title === '3小时内搞定');

    if (!targetList) {
      console.error('❌ 找不到"3小时内搞定"列表');
      process.exit(1);
    }

    console.log(`📋 找到任务列表：${targetList.title} (ID: ${targetList.id})`);

    // 添加任务
    const task = await addTask(
      targetList.id,
      '帮欢欢的妹妹处理发票',
      '通过API添加的测试任务'
    );

    console.log('\n✅ 测试成功！');
    console.log(`任务ID: ${task.id}`);
    console.log(`任务标题: ${task.title}`);
    console.log(`任务状态: ${task.status}`);

  } catch (error) {
    console.error('\n❌ 测试失败：', error.message);
  }
}

test();
