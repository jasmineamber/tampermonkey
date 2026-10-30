// ==UserScript==
// @name         已浏览
// @namespace    http://tampermonkey.net/
// @version      2025-01-16
// @description  try to take over the world!
// @author       You
// @match        https://x999x.me/forum.php?mod=viewthread&tid=*
// @match        https://x999x.me/forum.php?mod=forumdisplay&fid=*
// @icon         https://www.google.com/s2/favicons?sz=64&domain=x999x.me
// @grant               GM_registerMenuCommand
// @grant               GM_setValue
// @grant               GM_getValue
// ==/UserScript==

(async function() {
    'use strict';
    const KEY = "x1080x_viewed"
    let fid = document.querySelector(`#pt > div.z > a:nth-child(5)`).getAttribute("href").match(/fid=(\d+)/)[1]
    let dict = GM_getValue(KEY);
    if (dict == null) {
        dict = {}
    }
    console.log(dict)
    if (dict[fid]) {
        let ele = document.querySelector(`#waterfall div:has(a[href*="${dict[fid]}"])`)
        if (ele) {
            // 创建提醒元素
            const reminder = document.createElement('div');
            reminder.id = 'reminder';
            reminder.innerText = '已浏览';

            // 设置样式
            Object.assign(reminder.style, {
                position: 'fixed',
                top: '50px',
                left: '50%',
                transform: 'translateX(-50%)',
                padding: '10px 20px',
                backgroundColor: 'rgba(0, 0, 0, 0.8)',
                color: 'white',
                fontSize: '16px',
                borderRadius: '8px',
                boxShadow: '0 4px 8px rgba(0, 0, 0, 0.2)',
                zIndex: '1000',
                display: 'none',
            });

            // 将提醒元素添加到页面中
            document.body.appendChild(reminder);

            // 显示提醒
            function showReminder() {
                reminder.style.display = 'block';

            }

            // 立即调用显示提醒（或者根据需要触发）
            showReminder();

            ele.style.background = "red"
            let url = `${window.location.href.match(/.*fid=\d+/)[0]}&page=1`
            const response = await fetch(url)
            if (!response.ok) {
                throw new Error(`HTTP error! Status: ${response.status}`);
            }

            // 将响应的 HTML 文本解析为 DOM
            const htmlText = await response.text();
            const parser = new DOMParser();
            const doc = parser.parseFromString(htmlText, 'text/html');

            // 使用 CSS 选择器提取元素
            const element = doc.querySelector(".waterfall li a:has(img)");
            if (!element) {
                console.log("No elements found for the selector.");
                return null;
            }
            let tid = element.getAttribute("href").match(/tid=(\d+)/)[1]
            dict[fid] = tid
            GM_setValue(KEY, dict)
        }
    }
    GM_registerMenuCommand("记录", function () {
        let tid = window.location.href.match(/tid=(\d+)/)[1]
        dict[fid] = tid
        GM_setValue(KEY, dict)
    })
})();