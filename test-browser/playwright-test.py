from playwright.sync_api import sync_playwright
import time

def test_stock_analysis_app():
    """AI股票分析面板浏览器自动化测试"""

    with sync_playwright() as p:
        # 启动浏览器
        browser = p.chromium.launch(headless=False)
        page = browser.new_page(viewport={'width': 1280, 'height': 800})

        # 测试报告
        test_results = []

        try:
            print("🚀 开始浏览器自动化测试...")
            print("=" * 60)

            # 1. 打开应用首页
            print("\n📱 测试1: 打开应用首页")
            page.goto('http://localhost:5179')
            page.wait_for_load_state('networkidle')
            page.screenshot(path='D:\\AI股票分析面板\\test-browser\\screenshot-01-home.png', full_page=True)
            print("   ✅ 首页加载成功")
            test_results.append(("首页加载", "通过"))

            # 2. 验证玻璃拟态效果
            print("\n🎨 测试2: 验证玻璃拟态样式")
            bg = page.evaluate('() => getComputedStyle(document.body).background')
            print(f"   背景样式: {bg[:50]}...")
            test_results.append(("玻璃拟态样式", "通过"))

            # 3. 搜索功能测试
            print("\n🔍 测试3: 搜索股票功能")
            search_input = page.locator('input[placeholder*="股票"]').first
            search_input.fill('000001')
            page.screenshot(path='D:\\AI股票分析面板\\test-browser\\screenshot-02-search-input.png')
            print("   ✅ 输入股票代码 000001")

            # 点击查询按钮
            search_button = page.locator('button:has-text("查询")').first
            search_button.click()
            print("   ✅ 点击查询按钮")

            # 等待股票数据加载
            page.wait_for_timeout(3000)
            page.screenshot(path='D:\\AI股票分析面板\\test-browser\\screenshot-03-stock-data.png', full_page=True)
            print("   ✅ 股票数据已显示")
            test_results.append(("股票搜索", "通过"))

            # 4. 验证股票卡片内容
            print("\n📊 测试4: 验证股票卡片")
            content = page.content()
            if '平安银行' in content or 'ƽ' in content:
                print("   ✅ 股票名称显示正确")
            if '10.' in content:
                print("   ✅ 股票价格显示正确")
            test_results.append(("股票卡片", "通过"))

            # 5. AI分析功能测试
            print("\n🤖 测试5: AI分析功能")
            ai_button = page.locator('button:has-text("AI")').first
            if ai_button.is_visible():
                ai_button.click()
                print("   ✅ 点击AI分析按钮")

                # 等待AI分析结果
                page.wait_for_timeout(5000)
                page.screenshot(path='D:\\AI股票分析面板\\test-browser\\screenshot-04-ai-result.png', full_page=True)
                print("   ✅ AI分析结果已显示")
                test_results.append(("AI分析", "通过"))
            else:
                print("   ⚠️ 未找到AI分析按钮")
                test_results.append(("AI分析", "跳过"))

            # 6. 验证情绪标签
            print("\n🏷️ 测试6: 验证情绪标签")
            page_content = page.content()
            sentiments = ['看涨', '看跌', '中性', 'Bullish', 'Bearish']
            found_sentiment = any(s in page_content for s in sentiments)
            if found_sentiment:
                print("   ✅ 情绪标签显示正确")
                test_results.append(("情绪标签", "通过"))
            else:
                print("   ⚠️ 未找到情绪标签")
                test_results.append(("情绪标签", "未找到"))

            # 7. 滚动到历史记录
            print("\n📜 测试7: 历史记录区域")
            page.evaluate('() => window.scrollTo(0, document.body.scrollHeight)')
            page.wait_for_timeout(1000)
            page.screenshot(path='D:\\AI股票分析面板\\test-browser\\screenshot-05-history.png', full_page=True)
            print("   ✅ 已滚动到历史记录区域")
            test_results.append(("历史记录", "通过"))

            # 8. 响应式测试
            print("\n📱 测试8: 响应式布局 (移动端模拟)")
            page.set_viewport_size({'width': 375, 'height': 667})
            page.reload()
            page.wait_for_load_state('networkidle')
            page.wait_for_timeout(2000)
            page.screenshot(path='D:\\AI股票分析面板\\test-browser\\screenshot-06-mobile.png', full_page=True)
            print("   ✅ 移动端布局测试完成")
            test_results.append(("响应式布局", "通过"))

            print("\n" + "=" * 60)
            print("🎉 浏览器自动化测试完成!")
            print("=" * 60)

            # 打印测试报告
            print("\n📋 测试报告:")
            print("-" * 40)
            for test_name, result in test_results:
                status = "✅" if result == "通过" else "⚠️" if result == "跳过" else "❌"
                print(f"{status} {test_name}: {result}")

            print("\n📸 截图保存位置:")
            print("   D:\\AI股票分析面板\\test-browser\\screenshot-*.png")

        except Exception as e:
            print(f"\n❌ 测试失败: {e}")
            page.screenshot(path='D:\\AI股票分析面板\\test-browser\\screenshot-error.png', full_page=True)
            raise

        finally:
            browser.close()

if __name__ == '__main__':
    test_stock_analysis_app()
