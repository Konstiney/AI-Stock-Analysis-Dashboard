const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');

async function captureScreenshots() {
  console.log('📸 开始浏览器截图测试 (使用Edge浏览器)...\n');

  const screenshotDir = 'D:\\AI股票分析面板\\test-browser';

  // 使用系统Edge浏览器
  const browser = await chromium.launch({
    headless: true,
    executablePath: 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe'
  });

  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });

  try {
    // 1. 首页截图
    console.log('1️⃣ 访问首页...');
    await page.goto('http://localhost:5173');
    await page.waitForLoadState('networkidle');
    await page.waitForTimeout(2000);
    await page.screenshot({ path: path.join(screenshotDir, '01-home.png'), fullPage: true });
    console.log('   ✅ 首页截图已保存');

    // 2. 输入股票代码
    console.log('\n2️⃣ 输入股票代码...');
    const searchInput = await page.locator('input').first();
    await searchInput.fill('000001');
    await page.screenshot({ path: path.join(screenshotDir, '02-input.png') });
    console.log('   ✅ 输入截图已保存');

    // 3. 点击查询
    console.log('\n3️⃣ 点击查询按钮...');
    const searchButton = await page.locator('button:has-text("查询")').first();
    await searchButton.click();
    await page.waitForTimeout(3000);
    await page.screenshot({ path: path.join(screenshotDir, '03-stock-card.png'), fullPage: true });
    console.log('   ✅ 股票卡片截图已保存');

    // 4. 点击AI分析
    console.log('\n4️⃣ 点击AI分析...');
    const aiButton = await page.locator('button:has-text("AI")').first();
    if (await aiButton.isVisible().catch(() => false)) {
      await aiButton.click();
      console.log('   ⏳ 等待AI分析(约8秒)...');
      await page.waitForTimeout(8000);
      await page.screenshot({ path: path.join(screenshotDir, '04-ai-analysis.png'), fullPage: true });
      console.log('   ✅ AI分析截图已保存');
    } else {
      console.log('   ⚠️ 未找到AI分析按钮');
    }

    // 5. 滚动到历史记录
    console.log('\n5️⃣ 滚动到历史记录...');
    await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
    await page.waitForTimeout(1000);
    await page.screenshot({ path: path.join(screenshotDir, '05-history.png'), fullPage: true });
    console.log('   ✅ 历史记录截图已保存');

    // 6. 移动端测试
    console.log('\n6️⃣ 测试移动端布局...');
    await page.setViewportSize({ width: 375, height: 667 });
    await page.reload();
    await page.waitForLoadState('networkidle');
    await page.waitForTimeout(2000);
    await page.locator('input').first().fill('600519');
    await page.locator('button:has-text("查询")').first().click();
    await page.waitForTimeout(3000);
    await page.screenshot({ path: path.join(screenshotDir, '06-mobile.png'), fullPage: true });
    console.log('   ✅ 移动端截图已保存');

    console.log('\n' + '='.repeat(50));
    console.log('🎉 所有截图完成！');
    console.log('='.repeat(50));
    console.log('\n📁 截图保存位置:');
    console.log('   D:\\AI股票分析面板\\test-browser\\');
    console.log('   - 01-home.png (首页)');
    console.log('   - 02-input.png (输入股票代码)');
    console.log('   - 03-stock-card.png (股票数据卡片)');
    console.log('   - 04-ai-analysis.png (AI分析结果)');
    console.log('   - 05-history.png (历史记录)');
    console.log('   - 06-mobile.png (移动端适配)');

  } catch (error) {
    console.error('\n❌ 错误:', error.message);
    await page.screenshot({ path: path.join(screenshotDir, 'error.png'), fullPage: true });
  } finally {
    await browser.close();
  }
}

captureScreenshots();
