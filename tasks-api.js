#!/usr/bin/env node

/**
 * Google Tasks API 封装
 * 提供简单的函数来管理Google Tasks
 */

const fs = require('fs');
const path = require('path');
const { google } = require('googleapis');
const { oAuth2Client, TOKEN_PATH } = require('./get-token');

// 创建Tasks服务
const tasks = google.tasks({ version: 'v1', auth: oAuth2Client });

/**
 * 添加任务
 * @param {string} tasklist - 任务列表ID（使用'@default'表示默认列表）
 * @param {string} title - 任务标题
 * @param {string} notes - 任务描述（可选）
 * @param {string} due - 截止日期（可选，格式：YYYY-MM-DD）
 * @returns {Promise<Object>} 创建的任务对象
 */
async function addTask(tasklist, title, notes = '', due = null) {
  try {
    const resource = { title };
    if (notes) resource.notes = notes;
    if (due) resource.due = due;

    const res = await tasks.tasks.insert({
      tasklist,
      resource,
    });

    console.log(`✅ 任务已添加：${title}`);
    return res.data;
  } catch (error) {
    console.error(`❌ 添加任务失败：${error.message}`);
    throw error;
  }
}

/**
 * 标记任务为完成
 * @param {string} tasklist - 任务列表ID
 * @param {string} taskId - 任务ID
 * @returns {Promise<Object>} 更新后的任务对象
 */
async function completeTask(tasklist, taskId) {
  try {
    const res = await tasks.tasks.patch({
      tasklist,
      task: taskId,
      resource: {
        status: 'completed',
        completed: new Date().toISOString(),
      },
    });

    console.log(`✅ 任务已标记为完成`);
    return res.data;
  } catch (error) {
    console.error(`❌ 标记任务失败：${error.message}`);
    throw error;
  }
}

/**
 * 标记任务为未完成
 * @param {string} tasklist - 任务列表ID
 * @param {string} taskId - 任务ID
 * @returns {Promise<Object>} 更新后的任务对象
 */
async function uncompleteTask(tasklist, taskId) {
  try {
    const res = await tasks.tasks.patch({
      tasklist,
      task: taskId,
      resource: {
        status: 'needsAction',
      },
    });

    console.log(`✅ 任务已标记为未完成`);
    return res.data;
  } catch (error) {
    console.error(`❌ 更新任务失败：${error.message}`);
    throw error;
  }
}

/**
 * 获取所有任务列表
 * @returns {Promise<Array>} 任务列表数组
 */
async function getTaskLists() {
  try {
    const res = await tasks.tasklists.list();
    return res.data.items || [];
  } catch (error) {
    console.error(`❌ 获取任务列表失败：${error.message}`);
    throw error;
  }
}

/**
 * 获取指定任务列表的所有任务
 * @param {string} tasklist - 任务列表ID
 * @param {boolean} showCompleted - 是否显示已完成的任务
 * @returns {Promise<Array>} 任务数组
 */
async function getTasks(tasklist, showCompleted = false) {
  try {
    const res = await tasks.tasks.list({
      tasklist,
      showCompleted,
      maxResults: 100,
    });

    return res.data.items || [];
  } catch (error) {
    console.error(`❌ 获取任务失败：${error.message}`);
    throw error;
  }
}

/**
 * 搜索任务（通过标题关键词）
 * @param {string} tasklist - 任务列表ID
 * @param {string} keyword - 搜索关键词
 * @param {boolean} showCompleted - 是否包含已完成的任务
 * @returns {Promise<Array>} 匹配的任务数组
 */
async function searchTasks(tasklist, keyword, showCompleted = false) {
  try {
    const allTasks = await getTasks(tasklist, showCompleted);
    const matched = allTasks.filter(task =>
      task.title.toLowerCase().includes(keyword.toLowerCase()) ||
      (task.notes && task.notes.toLowerCase().includes(keyword.toLowerCase()))
    );

    return matched;
  } catch (error) {
    console.error(`❌ 搜索任务失败：${error.message}`);
    throw error;
  }
}

/**
 * 删除任务
 * @param {string} tasklist - 任务列表ID
 * @param {string} taskId - 任务ID
 * @returns {Promise<void>}
 */
async function deleteTask(tasklist, taskId) {
  try {
    await tasks.tasks.delete({
      tasklist,
      task: taskId,
    });

    console.log(`✅ 任务已删除`);
  } catch (error) {
    console.error(`❌ 删除任务失败：${error.message}`);
    throw error;
  }
}

/**
 * 创建新任务列表
 * @param {string} title - 任务列表标题
 * @returns {Promise<Object>} 创建的任务列表对象
 */
async function createTaskList(title) {
  try {
    const res = await tasks.tasklists.insert({
      resource: { title },
    });

    console.log(`✅ 任务列表已创建：${title}`);
    return res.data;
  } catch (error) {
    console.error(`❌ 创建任务列表失败：${error.message}`);
    throw error;
  }
}

/**
 * 清除所有已完成的任务
 * @param {string} tasklist - 任务列表ID
 * @returns {Promise<void>}
 */
async function clearCompleted(tasklist) {
  try {
    await tasks.tasks.clear({ tasklist });
    console.log(`✅ 已清除所有已完成的任务`);
  } catch (error) {
    console.error(`❌ 清除任务失败：${error.message}`);
    throw error;
  }
}

// 导出函数
module.exports = {
  addTask,
  completeTask,
  uncompleteTask,
  getTaskLists,
  getTasks,
  searchTasks,
  deleteTask,
  createTaskList,
  clearCompleted,
  tasks,
};
