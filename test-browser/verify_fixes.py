#!/usr/bin/env python3
"""
浏览器测试 - 验证股票名称乱码和AI分析400错误修复
"""
import time
from playwright.sync_api import sync_playwright

def test_stock_analysis():
    with sync_playwright() as p:
        browser = p.chromium.launch(headless=False)
        page = browser.new_page(viewport={'width': 1280, 'height': 800})

        # 捕获控制台日志
        page.on('console', lambda msg: print(f'[Console {msg.type}] {msg.text}'))

        print("1. 访问首页...")
        page.goto('http://localhost:5179')
        page.wait_for_load_state('networkidle')
        time.sleep(1)

        # 截图检查首页
        page.screenshot(path='D:/AI股票分析面板/test-browser/01-home.png', full_page=True)
        print("✓ 首页截图已保存")

        print("\n2. 搜索股票代码 000001...")
        # 找到输入框并输入
        input_field = page.locator('input[type="text"]').first
        input_field.fill('000001')
        time.sleep(0.5)

        # 点击搜索按钮
        search_btn = page.locator('button:has-text("查询")').first
        if search_btn.count() == 0:
            search_btn = page.locator('button').filter(has_text='查询').first
        search_btn.click()

        # 等待股票卡片出现
        page.wait_for_timeout(2000)

        # 截图检查搜索结果
        page.screenshot(path='D:/AI股票分析面板/test-browser/02-search-result.png', full_page=True)
        print("✓ 搜索结果截图已保存")

        # 检查股票名称是否正确显示（不是乱码）
        page_content = page.content()
        if '平安银行' in page_content:
            print("✓ 股票名称显示正确: 平安银行")
        else:
            print("✗ 股票名称可能显示为乱码")

        # 检查关键数据是否存在
        checks = ['price', 'changePercent', 'volume', 'high', 'low']
        for check in checks:
            if check in page_content.lower() or check in page_content:
                print(f"✓ 字段 {check} 存在")

        print("\n3. 测试AI分析...")
        # 找到AI分析按钮并点击
        analyze_btn = page.locator('button:has-text("AI")').first
        if analyze_btn.count() == 0:
            analyze_btn = page.locator('button').filter(has_text='分析').first

        if analyze_btn.count() > 0:
            analyze_btn.click()
            print("✓ 点击AI分析按钮")

            # 等待分析结果
            page.wait_for_timeout(5000)

            # 截图检查AI分析结果
            page.screenshot(path='D:/AI股票分析面板/test-browser/03-ai-analysis.png', full_page=True)
            print("✓ AI分析结果截图已保存")

            # 检查是否有错误弹窗
            alert_text = page.locator('.alert, .error, [role="alert"]').first
            if alert_text.count() > 0 and alert_text.is_visible():
                text = alert_text.text_content()
                if '400' in text or 'Error' in text or '错误' in text:
                    print(f"✗ 发现错误弹窗: {text}")
                else:
                    print(f"ℹ 提示信息: {text}")
            else:
                print("✓ 没有发现错误弹窗")

            # 检查AI分析结果是否显示
            ai_content = page.content()
            if any(x in ai_content for x in ['情绪', '风险', 'sentiment', 'risk']):
                print("✓ AI分析结果已显示")
            else:
                print("ℹ 未检测到AI分析结果关键词")
        else:
            print("✗ 未找到AI分析按钮")

        print("\n4. 测试移动端响应式...")
        page.set_viewport_size({'width': 375, 'height': 812})
        page.reload()
        page.wait_for_load_state('networkidle')
        time.sleep(2)
        page.screenshot(path='D:/AI股票分析面板/test-browser/04-mobile.png', full_page=True)
        print("✓ 移动端截图已保存")

        browser.close()
        print("\n✅ 测试完成！请检查截图文件确认显示效果。")

if __name__ == '__main__':
    test_stock_analysis()
