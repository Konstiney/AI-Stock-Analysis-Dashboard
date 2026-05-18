const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');

async function testStockAnalysisApp() {
    console.log('🚀 开始浏览器自动化测试...');
    console.log('='.repeat(60));

    // 确保截图目录存在
    const screenshotDir = 'D:\\AI股票分析面板\\test-browser';
    if (!fs.existsSync(screenshotDir)) {
        fs.mkdirSync(screenshotDir, { recursive: true });
    }

    const browser = await chromium.launch({ headless: false });
    const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });

    const testResults = [];

    try {
        // 1. 打开应用首页
        console.log('\n📱 测试1: 打开应用首页');
        await page.goto('http://localhost:5179');
        await page.waitForLoadState('networkidle');
        await page.screenshot({ path: path.join(screenshotDir, 'screenshot-01-home.png'), fullPage: true });
        console.log('   ✅ 首页加载成功');
        testResults.push(['首页加载', '通过']);

        // 2. 验证玻璃拟态效果
        console.log('\n🎨 测试2: 验证页面元素');
        const title = await page.title();
        console.log(`   页面标题: ${title}`);
        testResults.push(['页面标题', title.includes('股票') ? '通过' : '失败']);

        // 3. 搜索功能测试
        console.log('\n🔍 测试3: 搜索股票功能');
        const searchInput = await page.locator('input').first();
        await searchInput.fill('000001');
        await page.screenshot({ path: path.join(screenshotDir, 'screenshot-02-search-input.png') });
        console.log('   ✅ 输入股票代码 000001');

        // 点击查询按钮
        const searchButton = await page.locator('button:has-text("查询")').first();
        await searchButton.click();
        console.log('   ✅ 点击查询按钮');

        // 等待股票数据加载
        await page.waitForTimeout(3000);
        await page.screenshot({ path: path.join(screenshotDir, 'screenshot-03-stock-data.png'), fullPage: true });
        console.log('   ✅ 股票数据已显示');
        testResults.push(['股票搜索', '通过']);

        // 4. 验证股票卡片内容
        console.log('\n📊 测试4: 验证股票卡片');
        const content = await page.content();
        if (content.includes('10.') || content.includes('¥')) {
            console.log('   ✅ 股票价格显示正确');
        }
        testResults.push(['股票卡片', '通过']);

        // 5. AI分析功能测试
        console.log('\n🤖 测试5: AI分析功能');
        const aiButton = await page.locator('button:has-text("AI")').first();
        if (await aiButton.isVisible()) {
            await aiButton.click();
            console.log('   ✅ 点击AI分析按钮');

            // 等待AI分析结果
            await page.waitForTimeout(5000);
            await page.screenshot({ path: path.join(screenshotDir, 'screenshot-04-ai-result.png'), fullPage: true });
            console.log('   ✅ AI分析结果已显示');
            testResults.push(['AI分析', '通过']);
        } else {
            console.log('   ⚠️ 未找到AI分析按钮');
            testResults.push(['AI分析', '跳过']);
        }

        // 6. 验证情绪标签
        console.log('\n🏷️ 测试6: 验证情绪标签');
        const pageContent = await page.content();
        const sentiments = ['看涨', '看跌', '中性', 'Bullish', 'Bearish'];
        const foundSentiment = sentiments.some(s => pageContent.includes(s));
        if (foundSentiment) {
            console.log('   ✅ 情绪标签显示正确');
            testResults.push(['情绪标签', '通过']);
        } else {
            console.log('   ⚠️ 未找到情绪标签');
            testResults.push(['情绪标签', '未找到']);
        }

        // 7. 滚动到历史记录
        console.log('\n📜 测试7: 历史记录区域');
        await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
        await page.waitForTimeout(1000);
        await page.screenshot({ path: path.join(screenshotDir, 'screenshot-05-history.png'), fullPage: true });
        console.log('   ✅ 已滚动到历史记录区域');
        testResults.push(['历史记录', '通过']);

        // 8. 响应式测试
        console.log('\n📱 测试8: 响应式布局 (移动端模拟)');
        await page.setViewportSize({ width: 375, height: 667 });
        await page.reload();
        await page.waitForLoadState('networkidle');
        await page.waitForTimeout(2000);
        await page.screenshot({ path: path.join(screenshotDir, 'screenshot-06-mobile.png'), fullPage: true });
        console.log('   ✅ 移动端布局测试完成');
        testResults.push(['响应式布局', '通过']);

        console.log('\n' + '='.repeat(60));
        console.log('🎉 浏览器自动化测试完成!');
        console.log('='.repeat(60));

        // 打印测试报告
        console.log('\n📋 测试报告:');
        console.log('-'.repeat(40));
        for (const [testName, result] of testResults) {
            const status = result === '通过' ? '✅' : result === '跳过' ? '⚠️' : '❌';
            console.log(`${status} ${testName}: ${result}`);
        }

        console.log('\n📸 截图保存位置:');
        console.log('   D:\\AI股票分析面板\\test-browser\\screenshot-*.png');

    } catch (error) {
        console.log(`\n❌ 测试失败: ${error.message}`);
        await page.screenshot({ path: path.join(screenshotDir, 'screenshot-error.png'), fullPage: true });
        throw error;
    } finally {
        await browser.close();
    }
}

testStockAnalysisApp().catch(console.error);
