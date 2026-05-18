#!/usr/bin/env python3
"""使用 Microsoft Edge 浏览器截图"""
import time
from playwright.sync_api import sync_playwright

def capture_with_edge():
    with sync_playwright() as p:
        # 使用 Edge 浏览器
        browser = p.chromium.launch(
            headless=False,
            executable_path="C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe"
        )
        print("[OK] Edge browser started")

        page = browser.new_page(viewport={'width': 1280, 'height': 800})

        # 捕获控制台日志
        page.on('console', lambda msg: print('[Console] ' + msg.text))
        page.on('pageerror', lambda err: print('[Page Error] ' + str(err)))

        print("\n[1] Opening homepage...")
        page.goto('http://localhost:5179')
        page.wait_for_load_state('networkidle')
        time.sleep(1)
        page.screenshot(path='D:/AI股票分析面板/test-browser/edge-01-home.png', full_page=True)
        print("[OK] Screenshot: edge-01-home.png")

        print("\n[2] Searching stock 000001...")
        input_field = page.locator('input[type="text"]').first
        input_field.fill('000001')
        time.sleep(0.5)

        # 点击查询按钮
        search_btn = page.locator('button').filter(has_text='查询').first
        search_btn.click()
        print("[OK] Clicked search button")

        # 等待数据加载
        time.sleep(3)
        page.screenshot(path='D:/AI股票分析面板/test-browser/edge-02-stock.png', full_page=True)
        print("[OK] Screenshot: edge-02-stock.png")

        # 检查股票名称
        content = page.content()
        if '平安银行' in content:
            print("[OK] Stock name correct: 平安银行")
        elif 'ƽ' in content or '????' in content:
            print("[FAIL] Stock name still garbled")
        else:
            print("[?] Cannot confirm stock name")

        print("\n[3] Testing AI analysis...")
        ai_btn = page.locator('button').filter(has_text='AI').first
        if ai_btn.count() > 0:
            ai_btn.click()
            print("[OK] Clicked AI analysis button")
            time.sleep(5)
            page.screenshot(path='D:/AI股票分析面板/test-browser/edge-03-ai.png', full_page=True)
            print("[OK] Screenshot: edge-03-ai.png")

            # 检查是否有 400 错误
            page_content = page.content()
            if '400' in page_content and ('Request failed' in page_content or '错误' in page_content):
                print("[FAIL] Found 400 error popup")
            else:
                print("[OK] No 400 error found")

            # 检查 AI 结果
            if any(x in page_content for x in ['情绪', '风险', 'sentiment', 'risk', '分析']):
                print("[OK] AI analysis result displayed")
        else:
            print("[FAIL] AI analysis button not found")

        print("\n[4] Mobile viewport test...")
        page.set_viewport_size({'width': 375, 'height': 812})
        page.reload()
        page.wait_for_load_state('networkidle')
        time.sleep(2)
        page.screenshot(path='D:/AI股票分析面板/test-browser/edge-04-mobile.png', full_page=True)
        print("[OK] Screenshot: edge-04-mobile.png")

        browser.close()
        print("\n[DONE] All screenshots completed!")
        print("Location: D:/AI股票分析面板/test-browser/edge-*.png")

if __name__ == '__main__':
    capture_with_edge()
