#!/usr/bin/env python3
"""使用 Edge 浏览器截图"""
import time
import sys

try:
    from playwright.sync_api import sync_playwright
except ImportError:
    print("Playwright not installed, trying to install...")
    import subprocess
    subprocess.check_call([sys.executable, "-m", "pip", "install", "playwright"])
    subprocess.check_call([sys.executable, "-m", "playwright", "install", "chromium"])
    from playwright.sync_api import sync_playwright

def capture_screenshots():
    with sync_playwright() as p:
        # 尝试使用 Edge，如果失败则使用 Chromium
        try:
            browser = p.chromium.launch(
                headless=False,
                executable_path="C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe"
            )
            print("Using Edge browser")
        except:
            browser = p.chromium.launch(headless=False)
            print("Using Chromium browser")

        page = browser.new_page(viewport={'width': 1280, 'height': 800})

        print("\n1. 访问首页...")
        page.goto('http://localhost:5179')
        page.wait_for_load_state('networkidle')
        time.sleep(1)
        page.screenshot(path='D:/AI股票分析面板/test-browser/new-01-home.png', full_page=True)
        print("✓ 首页截图已保存: new-01-home.png")

        print("\n2. 搜索股票代码 000001...")
        input_field = page.locator('input[type="text"]').first
        input_field.fill('000001')
        time.sleep(0.5)

        search_btn = page.locator('button').filter(has_text='查询').first
        search_btn.click()
        time.sleep(2)

        page.screenshot(path='D:/AI股票分析面板/test-browser/new-02-stock-data.png', full_page=True)
        print("✓ 股票数据截图已保存: new-02-stock-data.png")

        # 检查股票名称
        content = page.content()
        if '平安银行' in content:
            print("✓ 股票名称显示正确: 平安银行")
        elif 'ƽ' in content:
            print("✗ 股票名称仍为乱码")
        else:
            print("? 无法确认股票名称状态")

        print("\n3. 测试AI分析...")
        ai_btn = page.locator('button').filter(has_text='AI').first
        if ai_btn.count() > 0 and ai_btn.is_visible():
            ai_btn.click()
            print("✓ 点击AI分析按钮")
            time.sleep(5)
            page.screenshot(path='D:/AI股票分析面板/test-browser/new-03-ai-analysis.png', full_page=True)
            print("✓ AI分析截图已保存: new-03-ai-analysis.png")

            # 检查错误弹窗
            error_elements = page.locator('.alert, .error, [role="alert"]').all()
            has_error = False
            for elem in error_elements:
                if elem.is_visible():
                    text = elem.text_content()
                    if '400' in text or 'Error' in text or '失败' in text:
                        print(f"✗ 发现错误: {text}")
                        has_error = True
            if not has_error:
                print("✓ 未发现400错误弹窗")
        else:
            print("✗ 未找到AI分析按钮")

        print("\n4. 移动端截图...")
        page.set_viewport_size({'width': 375, 'height': 812})
        page.reload()
        page.wait_for_load_state('networkidle')
        time.sleep(2)
        page.screenshot(path='D:/AI股票分析面板/test-browser/new-04-mobile.png', full_page=True)
        print("✓ 移动端截图已保存: new-04-mobile.png")

        browser.close()
        print("\n✅ 所有截图已完成!")

if __name__ == '__main__':
    capture_screenshots()
