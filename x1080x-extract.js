// ==UserScript==
// @name               x1080x-extract
// @license            MIT
// @namespace          https://openuserjs.org/users/jasmineamber
// @version            4.3.1
// @description        提取新版资源页压缩包下载链接
// @updateURL          https://openuserjs.org/meta/jasmineamber/x1080x-extract.meta.js
// @downloadURL        https://openuserjs.org/install/jasmineamber/x1080x-extract.user.js
// @copyright          2023, jasmineamber (https://openuserjs.org/users/jasmineamber)
// @author             jasmine
// @match              *://x999x.me/*
// @match              *://*.x999x.me/*
// @match              *://1080xin.vip/*
// @match              *://*.1080xin.vip/*
// @match              *://1080xin.com/*
// @match              *://*.1080xin.com/*
// @icon               https://www.google.com/s2/favicons?domain=www.x999x.me
// @require            https://cdn.jsdelivr.net/npm/hotkeys-js@3.8.7/dist/hotkeys.min.js
// @require            https://cdn.jsdelivr.net/gh/jasmineamber/tampermonkey@2e393ffe5198a5aa0d3f9fd901e3bc14866f725d/js/unrar.min.js
// @grant              GM_xmlhttpRequest
// @grant              GM_notification
// @grant              GM_download
// @grant              GM_addStyle
// @grant              GM_setValue
// @grant              GM_getValue
// @grant              GM_deleteValue
// @grant              GM_registerMenuCommand
// @grant              GM_unregisterMenuCommand
// @grant              GM_openInTab
// @connect            unrar.d2cool.com
// @connect            x999x.me
// @connect            x567x.me
// @connect            1080xin.vip
// @connect            *.1080xin.vip
// @connect            1080xin.com
// @connect            *.1080xin.com
// @run-at             document-idle
// @noframes
// ==/UserScript==

(function () {
    'use strict';

    const API_ROOT = '/api/';
    const RESOURCE_PATH_RE = /^\/resources\/([^/?#]+)/;
    const ZIP_TEXT_RE = /\.(?:txt|url|m3u8?|html?)$/i;
    const ZIP_IMAGE_RE = /\.(?:png|jpe?g)$/i;
    const MAX_TEXT_BYTES = 5 * 1024 * 1024;
    const MAX_ZIP_FILES = 200;
    const QRCODE_MODULE_URL = 'https://cdn.jsdelivr.net/npm/@nuintun/qrcode@3.3.0/+esm';
    const QRCODE_LOAD_ERROR = '二维码组件加载失败，请检查网络后重试';

    const ERROR_MESSAGES = {
        attachment_reference_invalid: '附件引用已失效，请刷新页面后重试。',
        attachment_level_forbidden: '当前账号没有下载该附件的权限。',
        attachment_limit: '已达到附件下载限制。',
        board_admission_required: '当前账号没有进入该版区的权限。',
        browser_pass_required: '浏览器验证已过期，请刷新页面完成验证后重试。',
        browser_pass_invalid: '浏览器验证失败，请刷新页面后重试。',
        cloudflare_challenge: '网站验证尚未完成，请刷新页面后重试。',
        csrf_failed: '页面登录信息已变化，请刷新页面后重试。',
        delivery_busy: '当前下载较多，请稍后重试。',
        delivery_unavailable: '下载服务暂时不可用，请稍后重试。',
        download_expired: '下载凭证已过期，请重新提取。',
        download_reauthorization_required: '下载条件已变化，请重新提取。',
        download_token_expired: '下载凭证已过期，请重新提取。',
        download_token_invalid: '下载凭证无效，请重新提取。',
        file_not_ready: '附件尚未准备好，请稍后再试。',
        file_verification_busy: '附件正在检查，请稍后重试。',
        file_withdrawn: '附件已撤回，无法下载。',
        insufficient_points: '点数不足，无法领取该附件。',
        login_required: '请先登录后再提取链接。',
        quota_exhausted: '今日或本月下载额度已用完。',
        rate_limited: '操作过于频繁，请稍后重试。',
        request_failed: '请求失败，请稍后重试。',
        request_timeout: '请求超时，请检查网络后重试。',
        service_unavailable: '服务暂时不可用，请稍后重试。',
        session_invalid: '登录状态已失效，请重新登录。',
        slot_level_required: '当前会员等级不能下载该附件。',
        topic_downloads_locked: '该主题的附件下载已暂停。',
    };

    class RequestError extends Error {
        constructor(code, message, status = 0) {
            super(message || ERROR_MESSAGES[code] || '操作未完成，请稍后重试。');
            this.name = 'RequestError';
            this.code = code || 'request_failed';
            this.status = status;
        }
    }

    // 菜单列表
    const menu_ALL = [
        ['menu_download', '下载附件', '下载附件', false],
        ['menu_qr', '识别百度二维码', '识别百度二维码', true],
    ];
    const menu_ID = [];

    for (const menu of menu_ALL) {
        if (GM_getValue(menu[0]) == null) {
            GM_setValue(menu[0], menu[3]);
        }
    }
    registerMenuCommand();

    function registerMenuCommand() {
        if (menu_ID.length >= menu_ALL.length) {
            for (const id of menu_ID) {
                GM_unregisterMenuCommand(id);
            }
        }
        for (let i = 0; i < menu_ALL.length; i++) {
            menu_ALL[i][3] = GM_getValue(menu_ALL[i][0]);
            menu_ID[i] = GM_registerMenuCommand(
                `${menu_ALL[i][3] ? '✅' : '❌'} ${menu_ALL[i][1]}`,
                function () {
                    menu_switch(`${menu_ALL[i][3]}`, `${menu_ALL[i][0]}`, `${menu_ALL[i][2]}`);
                },
            );
        }
    }

    function menu_switch(menu_status, name, tips) {
        if (menu_status === 'true') {
            GM_setValue(`${name}`, false);
            GM_notification({
                text: `已关闭 [${tips}] 功能\n（点击刷新网页后生效）`,
                timeout: 3500,
                onclick: function () {
                    location.reload();
                },
            });
        } else {
            GM_setValue(`${name}`, true);
            GM_notification({
                text: `已开启 [${tips}] 功能\n（点击刷新网页后生效）`,
                timeout: 3500,
                onclick: function () {
                    location.reload();
                },
            });
        }
        registerMenuCommand();
    }

    function menu_value(menuName) {
        for (const menu of menu_ALL) {
            if (menu[0] === menuName) {
                return menu[3];
            }
        }
        return undefined;
    }

    function sleep(ms) {
        return new Promise((resolve) => setTimeout(resolve, ms));
    }

    function randomId() {
        if (typeof crypto.randomUUID === 'function') {
            return crypto.randomUUID();
        }
        return Array.from(crypto.getRandomValues(new Uint8Array(16)), (value) =>
            value.toString(16).padStart(2, '0'),
        ).join('');
    }

    function add_element(type, attributes) {
        const element = document.createElement(type);
        if (attributes) {
            for (const [key, value] of Object.entries(attributes)) {
                element.setAttribute(key, value);
            }
        }
        return element;
    }

    function formatPoints(value) {
        const points = Number(value);
        if (!Number.isFinite(points)) {
            return String(value);
        }
        return Number.isInteger(points) ? String(points) : points.toFixed(2).replace(/0+$/, '').replace(/\.$/, '');
    }

    function errorMessage(code, fallback) {
        return ERROR_MESSAGES[code] || fallback || code || '操作未完成，请稍后重试。';
    }

    function withTimeout(promise, timeoutMs, message, code = 'request_timeout') {
        return new Promise((resolve, reject) => {
            const timer = setTimeout(() => reject(new RequestError(code, message)), timeoutMs);
            Promise.resolve(promise).then(
                (value) => {
                    clearTimeout(timer);
                    resolve(value);
                },
                (error) => {
                    clearTimeout(timer);
                    reject(error);
                },
            );
        });
    }

    function fetchWithTimeout(url, options, timeoutMs, message) {
        const controller = new AbortController();
        const timer = setTimeout(() => controller.abort(), timeoutMs);
        return fetch(url, {...options, signal: controller.signal})
            .catch((error) => {
                if (controller.signal.aborted) {
                    throw new RequestError('request_timeout', message);
                }
                throw error;
            })
            .finally(() => clearTimeout(timer));
    }

    function readCsrfCookie() {
        const metaName = document.querySelector('meta[name="x1080x-csrf-cookie"]')?.content;
        if (!metaName) {
            return '';
        }
        const cookie = document.cookie
            .split('; ')
            .find((item) => item.startsWith(`${metaName}=`));
        if (!cookie) {
            return '';
        }
        try {
            return decodeURIComponent(cookie.slice(metaName.length + 1));
        } catch (error) {
            return cookie.slice(metaName.length + 1);
        }
    }

    let csrfTokenPromise = null;

    async function getCsrfToken(force = false) {
        if (!force) {
            const token = readCsrfCookie();
            if (token) {
                return token;
            }
        }
        if (force) {
            csrfTokenPromise = null;
        }
        if (!csrfTokenPromise) {
            csrfTokenPromise = (async function () {
                const response = await fetchWithTimeout(
                    `${API_ROOT}auth/csrf`,
                    {
                        cache: 'no-store',
                        credentials: 'same-origin',
                    },
                    20_000,
                    '获取页面验证信息超时，请刷新页面后重试。',
                );
                if (!response.ok) {
                    const text = await response.text();
                    throw new RequestError('request_failed', text || '无法获取页面验证信息。', response.status);
                }
                const data = await withTimeout(
                    response.json(),
                    10_000,
                    '页面验证信息读取超时，请刷新页面后重试。',
                );
                if (!data.csrf_token) {
                    throw new RequestError('request_failed', '页面验证信息无效。', response.status);
                }
                return data.csrf_token;
            })().catch((error) => {
                csrfTokenPromise = null;
                throw error;
            });
        }
        return csrfTokenPromise;
    }

    async function responseError(response) {
        let data = {};
        try {
            data = JSON.parse(await withTimeout(
                response.clone().text(),
                10_000,
                '服务器错误信息读取超时。',
            ));
        } catch (error) {
            data = {};
        }
        return new RequestError(
            data.error || (response.status === 429 ? 'rate_limited' : 'request_failed'),
            data.message || errorMessage(data.error),
            response.status,
        );
    }

    async function requestJson(path, options = {}, retryCsrf = true, csrfTokenOverride = '') {
        const headers = new Headers(options.headers || {});
        const method = (options.method || 'GET').toUpperCase();
        if (options.body && !headers.has('Content-Type')) {
            headers.set('Content-Type', 'application/json');
        }
        if (method !== 'GET' && method !== 'HEAD') {
            headers.set('X-CSRFToken', csrfTokenOverride || await getCsrfToken());
        }

        let response;
        try {
            response = await fetchWithTimeout(`${API_ROOT}${path}`, {
                ...options,
                method,
                headers,
                cache: 'no-store',
                credentials: 'same-origin',
            }, 25_000, '服务器响应超时，请稍后重试。');
        } catch (error) {
            if (error instanceof RequestError) {
                throw error;
            }
            throw new RequestError('request_failed', '网络请求失败，请检查网络后重试。');
        }

        if (response.headers.get('cf-mitigated') === 'challenge') {
            throw new RequestError('cloudflare_challenge');
        }

        if (!response.ok) {
            const failure = await responseError(response);
            if (
                retryCsrf
                && response.status === 403
                && (failure.code === 'csrf_failed' || !response.headers.get('content-type')?.includes('json'))
            ) {
                const csrfToken = await getCsrfToken(true);
                return requestJson(path, options, false, csrfToken);
            }
            throw failure;
        }

        try {
            return await withTimeout(response.json(), 10_000, '服务器返回数据超时，请稍后重试。');
        } catch (error) {
            if (error instanceof RequestError) {
                throw error;
            }
            throw new RequestError('request_failed', '服务器返回了无效数据。', response.status);
        }
    }

    async function getQuote(slotId) {
        const quote = await requestJson(`slots/${encodeURIComponent(slotId)}/preview`);
        if (!quote || !quote.slot_id) {
            throw new RequestError('request_failed', '无法读取附件下载信息。');
        }
        return quote;
    }

    function quoteProblem(quote) {
        if (!quote.viewer_id) {
            return ERROR_MESSAGES.login_required;
        }
        if (quote.status === 'denied') {
            return errorMessage(quote.reason, '当前账号不能下载该附件。');
        }
        if (!quote.file_ready) {
            return errorMessage(quote.reason || 'file_not_ready');
        }
        if (!quote.version_id) {
            return '附件版本信息无效，请刷新页面后重试。';
        }
        return '';
    }

    async function claimDownload(quote) {
        const problem = quoteProblem(quote);
        if (problem) {
            throw new RequestError(quote.reason || 'request_failed', problem);
        }

        const payload = {
            expected_user_id: quote.viewer_id,
            slot_id: quote.slot_id,
            expected_version: quote.version_id,
            expected_price: quote.price_points,
            expected_payable: quote.payable_points,
            idempotency_key: randomId(),
        };
        const result = await requestJson('downloads/claim', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(payload),
        });
        if (result.requires_new_claim) {
            throw new RequestError('download_expired');
        }
        if (!result.receipt_id) {
            throw new RequestError('request_failed', '服务器没有返回下载凭证。');
        }
        return result.receipt_id;
    }

    async function validateReceiptBlob(blob, status, contentType = '') {
        if (contentType.includes('application/json') || contentType.includes('text/html')) {
            const text = await blob.text();
            let data = {};
            try {
                data = JSON.parse(text);
            } catch (error) {
                data = {};
            }
            if (data.error) {
                throw new RequestError(data.error, data.message || errorMessage(data.error), status);
            }
            throw new RequestError('request_failed', '服务器返回了错误页面，请刷新后重试。', status);
        }
        if (!blob.size) {
            throw new RequestError('request_failed', '下载到的附件为空。', status);
        }
        const sample = await blob.slice(0, 256).text();
        if (/^\s*(?:<!doctype|<html)/i.test(sample)) {
            throw new RequestError('request_failed', '服务器返回了错误页面，请刷新后重试。', status);
        }
        return blob;
    }

    async function fetchReceiptBlobWithPage(receiptId) {
        const response = await fetchWithTimeout(
            `${API_ROOT}downloads/file/${encodeURIComponent(receiptId)}`,
            {
                cache: 'no-store',
                credentials: 'same-origin',
            },
            25_000,
            '附件下载响应超时，请稍后重试。',
        );

        if (response.headers.get('cf-mitigated') === 'challenge') {
            throw new RequestError('cloudflare_challenge');
        }
        if (!response.ok) {
            throw await responseError(response);
        }
        const contentType = (response.headers.get('content-type') || '').toLowerCase();
        const blob = await withTimeout(
            response.blob(),
            30_000,
            '附件内容读取超时，请稍后重试。',
        );
        return validateReceiptBlob(blob, response.status, contentType);
    }

    function parseHeaderText(headerText) {
        const headers = {};
        for (const line of String(headerText || '').split(/\r?\n/)) {
            const separator = line.indexOf(':');
            if (separator > 0) {
                headers[line.slice(0, separator).trim().toLowerCase()] = line.slice(separator + 1).trim();
            }
        }
        return headers;
    }

    function toUint8Array(value) {
        if (!value) {
            throw new Error('服务器没有返回附件内容');
        }
        const tag = Object.prototype.toString.call(value);
        if (tag === '[object ArrayBuffer]' || tag === '[object SharedArrayBuffer]') {
            return new Uint8Array(value);
        }
        if (ArrayBuffer.isView(value)) {
            return new Uint8Array(value.buffer, value.byteOffset, value.byteLength);
        }
        throw new Error('服务器返回了无法识别的附件内容');
    }

    function bytesToText(bytes) {
        return new TextDecoder('utf-8').decode(bytes);
    }

    function fetchReceiptBlobWithGM(receiptId) {
        return new Promise((resolve, reject) => {
            GM_xmlhttpRequest({
                method: 'GET',
                url: new URL(`${API_ROOT}downloads/file/${encodeURIComponent(receiptId)}`, location.href).href,
                responseType: 'arraybuffer',
                timeout: 35_000,
                cookie: document.cookie,
                onload: async (response) => {
                    try {
                        const headers = parseHeaderText(response.responseHeaders);
                        if (response.response == null) {
                            throw new RequestError('delivery_unavailable', '下载服务没有返回附件内容。');
                        }
                        const contentType = headers['content-type'] || '';
                        const bytes = toUint8Array(response.response);
                        const blob = new Blob([bytes], {
                            type: contentType || 'application/octet-stream',
                        });
                        if (response.status < 200 || response.status >= 300) {
                            if (contentType.includes('application/json') || contentType.includes('text/html')) {
                                reject(await validateReceiptBlob(blob, response.status, contentType));
                                return;
                            }
                            throw new RequestError(
                                'request_failed',
                                errorMessage('delivery_unavailable'),
                                response.status,
                            );
                        }
                        resolve(await validateReceiptBlob(blob, response.status, contentType));
                    } catch (error) {
                        reject(error);
                    }
                },
                onerror: () => reject(new RequestError('delivery_unavailable', '下载服务连接失败，请稍后重试。')),
                ontimeout: () => reject(new RequestError('request_timeout', '附件下载超时，请稍后重试。')),
            });
        });
    }

    async function fetchReceiptBlob(receiptId) {
        try {
            return await fetchReceiptBlobWithGM(receiptId);
        } catch (error) {
            const noFallbackCodes = new Set([
                'download_expired',
                'download_reauthorization_required',
                'download_token_expired',
                'download_token_invalid',
                'file_not_ready',
                'file_withdrawn',
            ]);
            if (error instanceof RequestError && noFallbackCodes.has(error.code)) {
                throw error;
            }
            try {
                return await fetchReceiptBlobWithPage(receiptId);
            } catch (pageError) {
                throw pageError instanceof RequestError ? pageError : error;
            }
        }
    }

    function blobToBase64(blob) {
        return new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.onloadend = () => resolve(reader.result);
            reader.onerror = () => reject(reader.error || new Error('附件缓存失败'));
            reader.readAsDataURL(blob);
        });
    }

    function blobToArrayBuffer(blob) {
        if (typeof blob.arrayBuffer === 'function') {
            return blob.arrayBuffer();
        }
        return new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.onloadend = () => resolve(reader.result);
            reader.onerror = () => reject(reader.error || new Error('附件读取失败'));
            reader.readAsArrayBuffer(blob);
        });
    }

    async function dataUrlToBlob(dataUrl) {
        const response = await fetch(dataUrl);
        if (!response.ok) {
            throw new Error('附件缓存无效');
        }
        return response.blob();
    }

    function download_attach(blobData, file_name = null) {
        const anchor = document.createElement('a');
        const url = URL.createObjectURL(blobData);
        anchor.href = url;
        if (file_name) {
            anchor.download = file_name;
        }
        document.body.appendChild(anchor);
        anchor.click();
        setTimeout(function () {
            anchor.remove();
            URL.revokeObjectURL(url);
        }, 0);
    }

    function BlobToImageData(blob) {
        const blobUrl = URL.createObjectURL(blob);
        return new Promise((resolve, reject) => {
            const image = new Image();
            image.onload = () => resolve(image);
            image.onerror = (error) => reject(error);
            image.src = blobUrl;
        }).then((image) => {
            URL.revokeObjectURL(blobUrl);
            const [width, height] = [image.width, image.height];
            const canvas = document.createElement('canvas');
            canvas.width = width;
            canvas.height = height;
            const context = canvas.getContext('2d');
            context.drawImage(image, 0, 0);
            return context.getImageData(0, 0, width, height);
        });
    }

    let qrCodeModulePromise = null;

    function loadQrCodeModule() {
        if (!qrCodeModulePromise) {
            qrCodeModulePromise = import(QRCODE_MODULE_URL).catch((error) => {
                qrCodeModulePromise = null;
                throw new Error(QRCODE_LOAD_ERROR, {cause: error});
            });
        }
        return qrCodeModulePromise;
    }

    async function decodeQrLink(blob) {
        const {Decoder} = await loadQrCodeModule();
        const imageData = await BlobToImageData(blob);
        const result = new Decoder()
            .setOptions({canOverwriteImage: false})
            .decode(imageData.data, imageData.width, imageData.height);
        const link = result?.data?.trim();
        if (!link) {
            throw new Error('二维码中没有链接');
        }
        return link;
    }

    async function get_valid_link() {
        const urls = ['https://unrar.d2cool.com:8443'];
        for (const url of urls) {
            try {
                const response = await new Promise((resolve, reject) => {
                    GM_xmlhttpRequest({
                        method: 'GET',
                        url,
                        responseType: 'blob',
                        timeout: 5000,
                        onload: resolve,
                        onerror: reject,
                    });
                });
                const text = await response.response.text();
                if (text === 'Hello World!') {
                    return url;
                }
            } catch (error) {
                // 尝试下一个解压服务
            }
        }
        return null;
    }

    async function getRarPassword(blobData) {
        const serviceUrl = await get_valid_link();
        if (!serviceUrl) {
            throw new Error('二维码解压服务不可用');
        }
        const formData = new FormData();
        formData.append('file', new File([blobData], 'temp.rar'));
        const response = await new Promise((resolve, reject) => {
            GM_xmlhttpRequest({
                method: 'POST',
                url: `${serviceUrl}/unrar`,
                data: formData,
                responseType: 'blob',
                onload: resolve,
                onerror: reject,
            });
        });
        return (await response.response.text()).trim();
    }

    function cleanText(text) {
        return text.replace(/^\uFEFF/gm, '').replace(/^\u00BB\u00BF/gm, '');
    }

    function appendBaiduPassword(link, password) {
        if (!/^[A-Za-z0-9]{4}$/.test(password)) {
            return link;
        }
        try {
            const url = new URL(link);
            if (url.hostname.toLowerCase() !== 'pan.baidu.com' || !url.pathname.startsWith('/s/')) {
                return link;
            }
            url.searchParams.set('pwd', password);
            return url.href;
        } catch (error) {
            return link;
        }
    }

    function normalizeBaiduLink(match) {
        const linkMatch = match.match(/https?:\/\/pan\.baidu\.com\/s\/[\w-]+(?:\?[^\s]*)?/i);
        if (!linkMatch) {
            return match;
        }
        const passwordMatch = match.match(
            /[ \t]+(?:密码|密碼|提取码|提取碼)[：:]\s*([A-Za-z0-9]{4})/,
        );
        return appendBaiduPassword(linkMatch[0], passwordMatch?.[1]);
    }

    function extractArchivePassword(name) {
        const match = name.match(/提取[码碼][^:：\r\n]*[:：]\s*([A-Za-z0-9]{4})/);
        return match?.[1] || '';
    }

    function extractLinks(texts) {
        const patterns = [
            {pattern: /^(?!.*(?:8K))ed2k:\/\/.*mp4.*/gm},
            {pattern: /^ed2k:\/\/.*8K.*mp4.*/gm},
            {pattern: /^ed2k:\/\/.*\.rar.*/gm},
            {pattern: /^hhd800\.com@.*/gm},
            {pattern: /http:\/\/(25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)\.(25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)\.(25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)\.(25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?).*/gm},
            {pattern: /thunder:\/\/[A-Za-z0-9+/=]+/g},
            {pattern: /https:\/\/1fichier\.com\/\?\w+/g},
            {
                pattern: /https?:\/\/pan\.baidu\.com\/s\/[\w-]+(?:\?[^\s]*)?(?:[ \t]+(?:密码|密碼|提取码|提取碼)[：:]\s*[A-Za-z0-9]{4})?/gi,
                normalize: normalizeBaiduLink,
            },
        ];
        const groups = patterns.map(() => new Set());

        for (const originalText of texts) {
            const text = cleanText(originalText);
            patterns.forEach(({pattern, normalize}, index) => {
                const matches = text.match(pattern);
                if (matches) {
                    for (const match of matches) {
                        groups[index].add(normalize ? normalize(match) : match);
                    }
                }
            });
        }

        return groups
            .map((group) => [...group])
            .filter((group) => group.length)
            .map((group) => group.sort((left, right) => Number(right.includes('_8K')) - Number(left.includes('_8K'))));
    }

    function appendQrGroups(groups, qrLinks) {
        if (qrLinks.length) {
            groups.push(qrLinks.map((item) => item.trim()).filter(Boolean));
        }
        return groups.filter((group) => group.length);
    }

    class ZipArchive {
        constructor(buffer) {
            this.bytes = toUint8Array(buffer);
            this.view = new DataView(this.bytes.buffer, this.bytes.byteOffset, this.bytes.byteLength);
            this.entries = this.readCentralDirectory();
        }

        u16(offset) {
            this.assertRange(offset, 2);
            return this.view.getUint16(offset, true);
        }

        u32(offset) {
            this.assertRange(offset, 4);
            return this.view.getUint32(offset, true);
        }

        u64(offset) {
            this.assertRange(offset, 8);
            const value = this.u32(offset) + this.u32(offset + 4) * 0x1_0000_0000;
            if (!Number.isSafeInteger(value)) {
                throw new Error('ZIP 文件过大或格式不受支持');
            }
            return value;
        }

        assertRange(offset, length) {
            if (offset < 0 || length < 0 || offset + length > this.bytes.byteLength) {
                throw new Error('ZIP 文件结构损坏');
            }
        }

        findEndOfCentralDirectory() {
            const minimumOffset = Math.max(0, this.bytes.byteLength - 22 - 0xffff);
            for (let offset = this.bytes.byteLength - 22; offset >= minimumOffset; offset--) {
                if (this.u32(offset) !== 0x06054b50) {
                    continue;
                }
                const commentLength = this.u16(offset + 20);
                if (offset + 22 + commentLength <= this.bytes.byteLength) {
                    return offset;
                }
            }
            throw new Error('附件不是有效的 ZIP 文件');
        }

        readZip64Directory(endOffset) {
            const locatorOffset = endOffset - 20;
            this.assertRange(locatorOffset, 20);
            if (this.u32(locatorOffset) !== 0x07064b50) {
                throw new Error('ZIP64 目录定位信息缺失');
            }
            const directoryOffset = this.u64(locatorOffset + 8);
            this.assertRange(directoryOffset, 56);
            if (this.u32(directoryOffset) !== 0x06064b50) {
                throw new Error('ZIP64 目录结构损坏');
            }
            return {
                entryCount: this.u64(directoryOffset + 32),
                directorySize: this.u64(directoryOffset + 40),
                directoryOffset: this.u64(directoryOffset + 48),
            };
        }

        readZip64Extra(extraOffset, extraLength, values) {
            const endOffset = extraOffset + extraLength;
            let offset = extraOffset;
            while (offset + 4 <= endOffset) {
                const id = this.u16(offset);
                const size = this.u16(offset + 2);
                const dataOffset = offset + 4;
                const dataEnd = dataOffset + size;
                if (dataEnd > endOffset) {
                    break;
                }
                if (id === 0x0001) {
                    let cursor = dataOffset;
                    if (values.uncompressedSize === 0xffffffff && cursor + 8 <= dataEnd) {
                        values.uncompressedSize = this.u64(cursor);
                        cursor += 8;
                    }
                    if (values.compressedSize === 0xffffffff && cursor + 8 <= dataEnd) {
                        values.compressedSize = this.u64(cursor);
                        cursor += 8;
                    }
                    if (values.localHeaderOffset === 0xffffffff && cursor + 8 <= dataEnd) {
                        values.localHeaderOffset = this.u64(cursor);
                    }
                    return;
                }
                offset = dataEnd;
            }
        }

        getDataOffset(localHeaderOffset, compressedSize) {
            this.assertRange(localHeaderOffset, 30);
            if (this.u32(localHeaderOffset) !== 0x04034b50) {
                throw new Error('ZIP 文件头损坏');
            }
            const nameLength = this.u16(localHeaderOffset + 26);
            const extraLength = this.u16(localHeaderOffset + 28);
            const dataOffset = localHeaderOffset + 30 + nameLength + extraLength;
            this.assertRange(dataOffset, compressedSize);
            return dataOffset;
        }

        readCentralDirectory() {
            const endOffset = this.findEndOfCentralDirectory();
            let entryCount = this.u16(endOffset + 10);
            let directorySize = this.u32(endOffset + 12);
            let directoryOffset = this.u32(endOffset + 16);
            if (entryCount === 0xffff || directorySize === 0xffffffff || directoryOffset === 0xffffffff) {
                ({entryCount, directorySize, directoryOffset} = this.readZip64Directory(endOffset));
            }
            if (entryCount > MAX_ZIP_FILES) {
                throw new Error('压缩包内文件数量过多');
            }
            this.assertRange(directoryOffset, directorySize);

            const entries = [];
            let offset = directoryOffset;
            const directoryEnd = directoryOffset + directorySize;
            for (let index = 0; index < entryCount; index++) {
                this.assertRange(offset, 46);
                if (offset + 46 > directoryEnd || this.u32(offset) !== 0x02014b50) {
                    throw new Error('ZIP 中央目录损坏');
                }

                const flags = this.u16(offset + 8);
                const compressionMethod = this.u16(offset + 10);
                const nameLength = this.u16(offset + 28);
                const extraLength = this.u16(offset + 30);
                const commentLength = this.u16(offset + 32);
                const entryEnd = offset + 46 + nameLength + extraLength + commentLength;
                this.assertRange(offset + 46, nameLength + extraLength + commentLength);
                if (entryEnd > directoryEnd) {
                    throw new Error('ZIP 中央目录损坏');
                }

                const nameBytes = this.bytes.subarray(offset + 46, offset + 46 + nameLength);
                const values = {
                    compressedSize: this.u32(offset + 20),
                    uncompressedSize: this.u32(offset + 24),
                    localHeaderOffset: this.u32(offset + 42),
                };
                this.readZip64Extra(
                    offset + 46 + nameLength,
                    extraLength,
                    values,
                );

                const name = bytesToText(nameBytes).replace(/^\uFEFF/, '');
                entries.push({
                    name,
                    flags,
                    compressionMethod,
                    compressedSize: values.compressedSize,
                    uncompressedSize: values.uncompressedSize,
                    dataOffset: this.getDataOffset(values.localHeaderOffset, values.compressedSize),
                    isDirectory: name.endsWith('/'),
                });
                offset = entryEnd;
            }
            return entries;
        }

        async readEntry(entry) {
            if (entry.flags & 0x0001) {
                throw new Error('ZIP 附件已加密，无法解析');
            }
            const data = this.bytes.subarray(entry.dataOffset, entry.dataOffset + entry.compressedSize);
            if (entry.compressionMethod === 0) {
                return data;
            }
            if (entry.compressionMethod !== 8) {
                throw new Error(`ZIP 使用了不支持的压缩方式（${entry.compressionMethod}）`);
            }
            if (typeof DecompressionStream !== 'function') {
                throw new Error('当前浏览器不支持 ZIP 解压，请升级浏览器后重试');
            }
            try {
                const stream = new Blob([data]).stream().pipeThrough(new DecompressionStream('deflate-raw'));
                return new Uint8Array(await new Response(stream).arrayBuffer());
            } catch (error) {
                throw new Error('ZIP 附件解压失败');
            }
        }
    }

    async function parseZipAttachment(blobData) {
        const zip = new ZipArchive(await blobToArrayBuffer(blobData));

        const texts = [];
        const qrLinks = [];
        let qrModuleError = null;
        for (const entry of zip.entries) {
            if (entry.isDirectory) {
                continue;
            }
            if (ZIP_TEXT_RE.test(entry.name)) {
                if (entry.uncompressedSize > MAX_TEXT_BYTES) {
                    continue;
                }
                const data = await zip.readEntry(entry);
                if (data.byteLength > MAX_TEXT_BYTES) {
                    continue;
                }
                texts.push(bytesToText(data));
            }
            if (menu_value('menu_qr') && !qrModuleError && ZIP_IMAGE_RE.test(entry.name)) {
                try {
                    const data = await zip.readEntry(entry);
                    const type = /\.png$/i.test(entry.name) ? 'image/png' : 'image/jpeg';
                    const qrLink = await decodeQrLink(new Blob([data], {type}));
                    qrLinks.push(appendBaiduPassword(qrLink, extractArchivePassword(entry.name)));
                } catch (error) {
                    // 普通图片不是二维码时忽略
                    if (error instanceof Error && error.message === QRCODE_LOAD_ERROR) {
                        qrModuleError = error;
                    }
                }
            }
        }
        const groups = appendQrGroups(extractLinks(texts), qrLinks);
        if (!groups.length && qrModuleError) {
            throw qrModuleError;
        }
        return groups;
    }

    async function parseRarAttachment(blobData) {
        if (typeof Unrar === 'undefined') {
            throw new Error('RAR 解析组件未加载');
        }
        const unrar = new Unrar(await blobToArrayBuffer(blobData));
        const files = unrar.getEntries();
        const texts = [];
        const qrLinks = [];
        let qrModuleError = null;

        for (const file of files) {
            if (file.unpackSize > MAX_TEXT_BYTES) {
                continue;
            }
            if (file.name.toLowerCase().endsWith('.txt')) {
                const data = unrar.decompress(file.name);
                texts.push(await new Blob([data]).text());
            }
            if (menu_value('menu_qr') && !qrModuleError && file.name.toLowerCase().endsWith('.png')) {
                try {
                    const imageBlob = new Blob([unrar.decompress(file.name)]);
                    let qrLink = await decodeQrLink(imageBlob);
                    const fileNamePassword = extractArchivePassword(file.name);
                    if (fileNamePassword) {
                        qrLink = appendBaiduPassword(qrLink, fileNamePassword);
                    } else {
                        try {
                            const password = await getRarPassword(blobData);
                            qrLink = appendBaiduPassword(qrLink, password);
                        } catch (error) {
                            // 解压服务不可用时仍保留二维码中的原始链接
                        }
                    }
                    qrLinks.push(qrLink);
                } catch (error) {
                    // 普通图片不是二维码时忽略
                    if (error instanceof Error && error.message === QRCODE_LOAD_ERROR) {
                        qrModuleError = error;
                    }
                }
            }
        }
        const groups = appendQrGroups(extractLinks(texts), qrLinks);
        if (!groups.length && qrModuleError) {
            throw qrModuleError;
        }
        return groups;
    }

    async function parseAttachment(blobData, fileName) {
        const lowerName = fileName.toLowerCase();
        if (lowerName.endsWith('.zip')) {
            return parseZipAttachment(blobData);
        }
        if (lowerName.endsWith('.rar')) {
            return parseRarAttachment(blobData);
        }
        if (lowerName.endsWith('.txt')) {
            return extractLinks([await blobData.text()]);
        }
        throw new Error('不支持的附件格式');
    }

    async function getAttachmentBlob(state, onStage) {
        onStage('quote', '正在读取附件报价…');
        const quote = await getQuote(state.slotId);
        if (state.key !== activeState?.key) {
            return null;
        }
        state.quote = quote;
        const problem = quoteProblem(quote);
        if (problem) {
            throw new RequestError(quote.reason || 'request_failed', problem);
        }

        const cachedResource = GM_getValue('tid', null);
        const cachedVersion = GM_getValue('attach_version', null);
        const cachedData = GM_getValue('attach_data', null);
        if (cachedResource === state.resourceId && cachedVersion === quote.version_id && cachedData) {
            try {
                onStage('cache-read', '正在读取附件缓存…');
                const cachedBlob = await withTimeout(
                    dataUrlToBlob(cachedData),
                    10_000,
                    '附件缓存读取超时，将重新下载。',
                );
                if (cachedBlob.size) {
                    return {blobData: cachedBlob, quote, fromCache: true};
                }
            } catch (error) {
                GM_deleteValue('attach_data');
            }
        }

        for (let attempt = 0; attempt < 2; attempt++) {
            try {
                onStage('claim', '正在领取下载凭证…');
                const receiptId = await claimDownload(quote);
                onStage('download', '正在下载附件…');
                const blobData = await fetchReceiptBlob(receiptId);
                if (state.key !== activeState?.key) {
                    return null;
                }
                return {blobData, quote, fromCache: false};
            } catch (error) {
                if (error instanceof RequestError && error.code === 'download_expired' && attempt === 0) {
                    onStage('claim-retry', '下载凭证已更新，正在重新领取…');
                    state.quote = await getQuote(state.slotId);
                    continue;
                }
                throw error;
            }
        }
        throw new RequestError('request_failed', '无法取得附件下载凭证。');
    }

    async function cacheAttachment(state, result) {
        try {
            const blobData = result.blobData;
            await withTimeout((async function () {
                GM_setValue('tid', state.resourceId);
                GM_setValue('attach_version', result.quote.version_id);
                GM_setValue("attach_data", await blobToBase64(blobData));
            })(), 15_000, '附件缓存保存超时。');
            console.info('[x1080x-extract] attachment cache saved');
        } catch (error) {
            console.warn('[x1080x-extract] attachment cache skipped', error);
        }
    }

    const ICON_EXTRACT = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 512" aria-hidden="true"><path d="M75.23 33.4 320 63.1l244.8-29.7c6.7-.84 13.2 2.66 16.3 8.72l41.7 83.38c8.9 17.9-.6 39.6-19.9 45.1l-163.3 46.7c-13.9 3.9-28.8-1.9-36.2-15.2L320 63.1l-83.4 138.9c-7.4 13.3-22.3 19.1-36.2 15.2L37.07 170.6C17.81 165.1 8.28 143.4 17.24 125.5l41.7-83.38c3.03-6.06 9.56-9.56 16.29-8.72ZM321.1 128l54.8 91.4c14.9 24.8 44.6 35.7 72.5 28.6L576 211.6v166.9c0 22-15 41.2-36.4 46.6l-204.1 51c-10.2 2.6-20.8 2.6-31 0l-204.1-51C78.99 419.7 64 400.5 64 378.5V211.6l127.6 36.4c27.9 7.1 57.7-3.8 72.6-28.6L318.9 128h2.2Z"/></svg>`;
    const ICON_COPY = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" aria-hidden="true"><path d="M384 96V0H272c-26.51 0-48 21.49-48 48v288c0 26.51 21.49 48 48 48h192c26.51 0 48-21.49 48-48V128h-95.1C398.4 128 384 113.6 384 96ZM416 0v96h96L416 0ZM192 352V128H48c-26.51 0-48 21.49-48 48v288c0 26.51 21.49 48 48 48h192c26.51 0 48-21.49 48-48v-80h-32c-35.3 0-64-28.7-64-64Z"/></svg>`;

    function readPageContext() {
        const pathMatch = RESOURCE_PATH_RE.exec(location.pathname);
        if (!pathMatch) {
            return null;
        }
        const firstPost = document.querySelector('#first-post');
        const attachments = firstPost?.querySelector('.attachments-section');
        const attachment = attachments?.querySelector('.attachment[data-slot-id]');
        const slotId = attachment?.dataset.slotId;
        if (!attachments || !attachment || !slotId) {
            return null;
        }
        const fileName = attachment.querySelector('.file-name')?.getAttribute('title')
            || attachment.querySelector('.file-name')?.textContent?.trim()
            || 'attachment';
        return {
            resourceId: pathMatch[1],
            slotId,
            fileName,
            attachment,
            attachments,
            key: `${pathMatch[1]}:${slotId}`,
        };
    }

    function updateButtonLabel(state, quote = state.quote, fromCache = false) {
        if (!state.label) {
            return;
        }
        if (fromCache) {
            state.label.textContent = '提取链接';
            return;
        }
        const points = Number(quote?.payable_points || 0);
        state.label.textContent = points > 0 ? `提取链接（${formatPoints(points)} 点）` : '提取链接';
    }

    function setBusy(state, busy, text = '') {
        state.button.disabled = busy;
        state.wrapper.classList.toggle('is-busy', busy);
        if (busy) {
            state.label.textContent = text || '正在提取…';
        } else {
            updateButtonLabel(state, state.quote, state.fromCache);
        }
    }

    function showOutputMessage(state, message, isError = false) {
        state.output.replaceChildren();
        const note = add_element('p', {
            class: `x1080x-extract-message${isError ? ' is-error' : ''}`,
        });
        note.textContent = message;
        state.output.appendChild(note);
    }

    function publishDebug(state) {
        window.__x1080xExtractDebug = {
            key: state.key,
            stage: state.stage,
            message: state.stageMessage,
            busy: state.busy,
            fromCache: state.fromCache,
        };
    }

    function reportStage(state, stage, message) {
        state.stage = stage;
        state.stageMessage = message;
        publishDebug(state);
        console.info(`[x1080x-extract] ${stage}: ${message}`);
        if (state.key === activeState?.key) {
            showOutputMessage(state, message);
        }
    }

    function renderLinks(state, groups) {
        state.output.replaceChildren();

        groups.forEach((group, index) => {
            const row = add_element('div', {class: 'link_copy'});
            const text = add_element('span', {class: 'txt'});
            const copyButton = add_element('button', {
                class: 'icon',
                type: 'button',
                title: `点击复制${index < 4 ? `（Alt+${index + 1}）` : ''}`,
                'aria-label': `复制链接组${index < 4 ? `（Alt+${index + 1}）` : ''}`,
            });
            const copyLabel = add_element('span', {class: 'copy-label'});
            text.textContent = `${group.join('\n')}\n`;
            copyButton.innerHTML = ICON_COPY;
            copyLabel.textContent = '复制';
            copyButton.appendChild(copyLabel);
            copyButton.addEventListener('click', function () {
                copyToClipboard(text, row);
            });
            row.appendChild(text);
            row.appendChild(copyButton);
            state.output.appendChild(row);
        });
    }

    let copyToast = null;
    let copyToastTimer = null;

    function hideCopyToast() {
        clearTimeout(copyToastTimer);
        copyToastTimer = null;
        copyToast?.remove();
        copyToast = null;
    }

    function showCopyToast(text) {
        if (!copyToast || !copyToast.isConnected) {
            copyToast = add_element('div', {
                class: 'x1080x-copy-toast',
                role: 'status',
                'aria-live': 'polite',
                'aria-atomic': 'true',
            });
            const title = add_element('strong', {class: 'x1080x-copy-toast-title'});
            const link = add_element('span', {class: 'x1080x-copy-toast-link'});
            title.textContent = '复制成功';
            copyToast.append(title, link);
            document.body.appendChild(copyToast);
        }

        copyToast.querySelector('.x1080x-copy-toast-link').textContent = text;
        copyToast.classList.remove('is-visible');
        void copyToast.offsetWidth;
        copyToast.classList.add('is-visible');
        clearTimeout(copyToastTimer);
        copyToastTimer = setTimeout(hideCopyToast, 3000);
    }

    async function copyToClipboard(textElement, rowElement, {showToast = false} = {}) {
        const text = textElement.textContent.replace(/\n$/, '');
        let copied = false;
        try {
            await navigator.clipboard.writeText(text);
            copied = true;
        } catch (error) {
            const textarea = add_element('textarea');
            textarea.value = text;
            textarea.style.position = 'fixed';
            textarea.style.opacity = '0';
            document.body.appendChild(textarea);
            textarea.select();
            try {
                copied = document.execCommand('copy');
            } catch (fallbackError) {
                copied = false;
            } finally {
                textarea.remove();
            }
        }
        rowElement.classList.add('flashBG');
        setTimeout(function () {
            rowElement.classList.remove('flashBG');
        }, 1000);
        if (showToast) {
            if (copied) {
                showCopyToast(text);
            } else {
                hideCopyToast();
            }
        }
        return copied;
    }

    async function runExtraction(state) {
        if (state.busy) {
            return state.groups;
        }
        state.busy = true;
        setBusy(state, true);
        reportStage(state, 'start', '正在准备提取附件…');
        try {
            if (state.cachePromise) {
                await state.cachePromise;
            }
            const result = await getAttachmentBlob(state, (stage, message) => {
                reportStage(state, stage, message);
            });
            if (!result || state.key !== activeState?.key) {
                return [];
            }
            state.fromCache = result.fromCache;
            if (!result.fromCache && !state.cachePromise) {
                state.cachePromise = cacheAttachment(state, result).finally(() => {
                    state.cachePromise = null;
                });
            }
            if (menu_value('menu_download')) {
                download_attach(result.blobData, state.fileName);
            }
            reportStage(state, 'parse', '正在解析附件内容…');
            const groups = await withTimeout(
                parseAttachment(result.blobData, state.fileName),
                60_000,
                '附件解析超时，请重试。',
            );
            if (!groups.length) {
                throw new Error('提取不到链接');
            }
            if (state.key !== activeState?.key) {
                return [];
            }
            state.groups = groups;
            renderLinks(state, groups);
            state.stage = 'complete';
            state.stageMessage = '';
            publishDebug(state);
            return groups;
        } catch (error) {
            const message = error instanceof Error ? error.message : String(error);
            state.stage = 'error';
            state.stageMessage = message;
            console.error('[x1080x-extract] extraction failed', error);
            showOutputMessage(state, message, true);
            alert(message);
            return [];
        } finally {
            state.busy = false;
            setBusy(state, false);
            publishDebug(state);
        }
    }

    function refreshQuote(state) {
        getQuote(state.slotId)
            .then((quote) => {
                if (state.key !== activeState?.key) {
                    return;
                }
                state.quote = quote;
                const problem = quoteProblem(quote);
                if (problem) {
                    state.label.textContent = quote.viewer_id ? '暂不可下载' : '需登录';
                    state.button.title = problem;
                } else {
                    updateButtonLabel(state);
                }
            })
            .catch(() => {
                // 点击提取时会再次请求并显示具体错误
            });
    }

    function createUi(context) {
        const fileGet = context.attachment.querySelector('.file-get');
        const attachmentList = context.attachment.closest('.attachment-list') || context.attachment.parentElement;
        if (!fileGet || !attachmentList) {
            return null;
        }

        const wrapper = add_element('div', {class: 'x1080x-extract'});
        const button = add_element('button', {
            class: 'button secondary tool x1080x-extract-button',
            type: 'button',
        });
        const icon = add_element('span', {class: 'x1080x-extract-icon'});
        const label = add_element('span', {class: 'x1080x-extract-label'});
        icon.innerHTML = ICON_EXTRACT;
        label.textContent = '提取链接';
        button.append(icon, label);
        wrapper.appendChild(button);
        fileGet.prepend(wrapper);

        const output = add_element('div', {class: 'x1080x-extract-output'});
        attachmentList.insertAdjacentElement('afterend', output);

        const state = {
            ...context,
            wrapper,
            button,
            icon,
            label,
            output,
            quote: null,
            groups: [],
            busy: false,
            fromCache: false,
            cachePromise: null,
        };
        button.addEventListener('click', function () {
            runExtraction(state);
        });
        refreshQuote(state);
        return state;
    }

    let activeState = null;
    let reconcileTimer = null;
    let pageLoadReady = document.readyState === 'complete';

    function cleanupState() {
        if (!activeState) {
            return;
        }
        activeState.wrapper.remove();
        activeState.output.remove();
        activeState = null;
    }

    function reconcilePage() {
        if (!pageLoadReady) {
            return;
        }
        const context = readPageContext();
        if (
            activeState
            && context
            && activeState.key === context.key
            && activeState.wrapper.isConnected
            && activeState.output.isConnected
        ) {
            return;
        }

        cleanupState();
        if (!context) {
            return;
        }
        activeState = createUi(context);
        if (!activeState) {
            return;
        }
    }

    function scheduleReconcile(delay = 80) {
        clearTimeout(reconcileTimer);
        reconcileTimer = setTimeout(reconcilePage, delay);
    }

    GM_addStyle(`
        .x1080x-extract {
            display: flex;
            align-items: center;
            margin-right: 8px;
        }

        .x1080x-extract-button {
            display: inline-flex;
            align-items: center;
            gap: 6px;
            white-space: nowrap;
        }

        .x1080x-extract-button:disabled {
            cursor: wait;
            opacity: .72;
        }

        .x1080x-extract-icon {
            display: inline-flex;
            align-items: center;
            justify-content: center;
            width: 16px;
            height: 16px;
        }

        .x1080x-extract-icon svg {
            width: 16px;
            height: 16px;
            fill: currentColor;
        }

        .x1080x-extract.is-busy .x1080x-extract-icon {
            animation: x1080x-extract-spin 1s linear infinite;
        }

        .x1080x-extract.is-busy .x1080x-extract-icon svg {
            display: none;
        }

        .x1080x-extract.is-busy .x1080x-extract-icon::before {
            content: "";
            display: block;
            box-sizing: border-box;
            width: 14px;
            height: 14px;
            border: 2px solid currentColor;
            border-right-color: transparent;
            border-radius: 50%;
            opacity: .8;
        }

        .x1080x-extract-output {
            grid-column: 1 / -1;
            display: grid;
            gap: 8px;
            box-sizing: border-box;
            width: 100%;
            min-width: 0;
            margin-top: 12px;
            padding: 12px 16px 16px;
            border-top: 1px solid var(--color-line, #e4e7ec);
        }

        .x1080x-extract-message {
            margin: 0;
            padding: 10px 12px;
            color: var(--color-muted, #667085);
            background: var(--color-soft, #f7f8fa);
            border: 1px solid var(--color-line, #e4e7ec);
            border-radius: var(--radius-control, 10px);
            font-size: var(--text-meta, 13px);
            line-height: var(--leading-meta, 18px);
        }

        .x1080x-extract-message.is-error {
            color: var(--color-accent-text, #c62828);
            background: var(--color-accent-soft, #fff4f3);
            border-color: var(--color-accent-edge, #f3bbb7);
        }

        .link_copy {
            display: grid;
            grid-template-columns: minmax(0, 1fr) auto;
            align-items: center;
            gap: 12px;
            width: 100%;
            min-width: 0;
            padding: var(--pad-row, 12px);
            background: var(--color-soft, #f7f8fa);
            border: 1px solid var(--color-line, #e4e7ec);
            border-radius: var(--radius-card, 12px);
            color: var(--color-ink, #1f2937);
            font-size: var(--text-small, 12px);
            line-height: 1.6;
            transition: background-color .2s ease, border-color .2s ease;
        }

        .link_copy:hover {
            background: var(--color-hover, #f1f3f6);
            border-color: var(--color-edge, #cfd4dc);
        }

        .link_copy .txt {
            display: block;
            min-width: 0;
            overflow-wrap: anywhere;
            word-break: break-word;
            white-space: pre-line;
            font-family: var(--font-mono, ui-monospace, Consolas, monospace);
            font-size: var(--text-small, 12px);
            line-height: 1.6;
        }

        .link_copy .icon {
            display: inline-flex;
            align-items: center;
            justify-content: center;
            gap: 6px;
            min-width: 76px;
            height: 36px;
            padding: 0 12px;
            color: var(--color-link, #315efb);
            background: var(--color-card, #fff);
            border: 1px solid var(--color-edge, #dfe3e8);
            border-radius: var(--radius-control, 10px);
            cursor: pointer;
            font: inherit;
            font-size: var(--text-meta, 13px);
            font-weight: var(--font-weight-medium, 500);
            line-height: 1;
            transition:
                background-color .16s ease,
                border-color .16s ease,
                transform .12s ease;
        }

        .link_copy .icon:hover {
            background: var(--color-hover, #f1f3f6);
            border-color: var(--color-link, #315efb);
        }

        .link_copy .icon:active {
            transform: translateY(1px);
        }

        .link_copy .icon:focus-visible {
            outline: 2px solid var(--color-link, #315efb);
            outline-offset: 2px;
        }

        .link_copy .icon svg {
            width: 16px;
            height: 16px;
            fill: currentColor;
        }

        .link_copy.flashBG {
            animation: x1080x-extract-flash .85s ease-out;
        }

        .x1080x-copy-toast {
            position: fixed;
            left: 50%;
            bottom: calc(20px + env(safe-area-inset-bottom, 0px));
            z-index: 10000;
            box-sizing: border-box;
            width: min(560px, calc(100vw - 32px));
            padding: 12px 14px;
            color: var(--color-ink, #1f2937);
            background: var(--color-card, #fff);
            border: 1px solid var(--color-line, #e4e7ec);
            border-radius: var(--radius-card, 12px);
            box-shadow: 0 12px 36px rgba(15, 23, 42, .18);
            font-family: var(--font-sans, ui-sans-serif, system-ui, sans-serif);
            opacity: 0;
            pointer-events: none;
            transform: translate(-50%, 10px);
        }

        .x1080x-copy-toast.is-visible {
            animation: x1080x-copy-toast-life 3s ease-out both;
        }

        .x1080x-copy-toast-title {
            display: block;
            color: var(--color-ok, #198754);
            font-size: var(--text-meta, 13px);
            font-weight: var(--font-weight-semibold, 600);
            line-height: 1.5;
        }

        .x1080x-copy-toast-link {
            display: -webkit-box;
            margin-top: 4px;
            max-height: 4.8em;
            overflow: hidden;
            overflow-wrap: anywhere;
            word-break: break-word;
            white-space: pre-line;
            font-family: var(--font-mono, ui-monospace, Consolas, monospace);
            font-size: var(--text-small, 12px);
            line-height: 1.6;
            -webkit-box-orient: vertical;
            -webkit-line-clamp: 3;
        }

        @keyframes x1080x-extract-spin {
            to {
                transform: rotate(360deg);
            }
        }

        @keyframes x1080x-extract-flash {
            0% {
                background: var(--color-ok-soft, #eaf8f0);
                border-color: var(--color-ok, #3dcb8a);
            }
            100% {
                background: var(--color-soft, #f7f8fa);
                border-color: var(--color-line, #e4e7ec);
            }
        }

        @keyframes x1080x-copy-toast-life {
            0% {
                opacity: 0;
                transform: translate(-50%, 10px);
            }
            12%,
            86% {
                opacity: 1;
                transform: translate(-50%, 0);
            }
            100% {
                opacity: 0;
                transform: translate(-50%, 6px);
            }
        }

        @media (prefers-reduced-motion: reduce) {
            .x1080x-copy-toast.is-visible {
                animation: none;
                opacity: 1;
                transform: translateX(-50%);
            }
        }

        @media (max-width: 480px) {
            .link_copy {
                align-items: flex-start;
                gap: 8px;
                padding: 10px;
            }

            .link_copy .icon {
                min-width: 0;
                height: 34px;
                padding: 0 10px;
            }

            .x1080x-copy-toast {
                bottom: calc(12px + env(safe-area-inset-bottom, 0px));
                width: calc(100vw - 24px);
            }
        }
    `);

    hotkeys('alt+1,alt+2,alt+3,alt+4', async function (event, handler) {
        event.preventDefault();
        const state = activeState;
        if (!state) {
            return;
        }
        let rows = state.output.querySelectorAll('.link_copy');
        if (!rows.length) {
            await runExtraction(state);
            rows = state.output.querySelectorAll('.link_copy');
        }
        if (!rows.length) {
            return;
        }
        const requestedIndex = Number(handler.key.replace('alt+', '')) - 1;
        const row = rows[Math.min(requestedIndex, rows.length - 1)];
        const text = row.querySelector('.txt');
        if (!text) {
            return;
        }
        await copyToClipboard(text, row, {showToast: true});
    });

    const observer = new MutationObserver(scheduleReconcile);
    observer.observe(document.documentElement, {childList: true, subtree: true});
    window.addEventListener('popstate', scheduleReconcile);
    window.addEventListener('pageshow', function () {
        if (document.readyState === 'complete') {
            pageLoadReady = true;
        }
        scheduleReconcile(pageLoadReady ? 100 : 80);
    });
    window.addEventListener('load', function () {
        pageLoadReady = true;
        scheduleReconcile(100);
    }, {once: true});

    if (pageLoadReady) {
        scheduleReconcile(100);
    }
})();
