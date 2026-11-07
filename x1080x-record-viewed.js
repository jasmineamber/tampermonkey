// ==UserScript==
// @name         已浏览
// @namespace    http://tampermonkey.net/
// @version      2026-11-01.1
// @description  手动记录板块最近浏览的资源，并在板块页标记
// @author       You
// @match        *://x999x.me/*
// @match        *://*.x999x.me/*
// @match        *://1080xin.vip/*
// @match        *://*.1080xin.vip/*
// @match        *://1080xin.com/*
// @match        *://*.1080xin.com/*
// @icon         https://www.google.com/s2/favicons?sz=64&domain=x999x.me
// @grant        GM_registerMenuCommand
// @grant        GM_unregisterMenuCommand
// @grant        GM_setValue
// @grant        GM_getValue
// @grant        GM_notification
// @grant        GM_addStyle
// @run-at       document-idle
// @noframes
// ==/UserScript==

(function () {
    'use strict';

    const VIEWED_KEY = 'x1080x_viewed';
    const LAST_BOARD_KEY = 'x1080x_last_board';
    const ROUTE_RE = /^\/(boards|resources)\/([^/?#]+)/;
    const RECONCILE_DELAY = 80;
    const HYDRATION_DELAY = 120;
    const FOLLOW_UP_TIMEOUT = 10_000;

    let pageLoadReady = document.readyState === 'complete';
    let hydrationTimer = null;
    let reconcileTimer = null;
    let menuId = null;
    let stylesAdded = false;
    let activeMark = null;
    let followUp = null;
    let lastBoardId = readLastBoardId();

    function parseRoute(pathname = location.pathname) {
        const match = ROUTE_RE.exec(pathname);
        if (!match) {
            return null;
        }
        return {
            type: match[1],
            id: match[2],
        };
    }

    function currentRoute() {
        return parseRoute();
    }

    function readLastBoardId() {
        try {
            return sessionStorage.getItem(LAST_BOARD_KEY) || '';
        } catch (error) {
            return '';
        }
    }

    function rememberBoardRoute(route) {
        if (!route || route.type !== 'boards' || route.id === lastBoardId) {
            return;
        }
        lastBoardId = route.id;
        try {
            sessionStorage.setItem(LAST_BOARD_KEY, route.id);
        } catch (error) {
            // sessionStorage 不可用时仍保留当前页面内状态。
        }
    }

    function trackCurrentRoute() {
        const route = currentRoute();
        rememberBoardRoute(route);
        return route;
    }

    function readViewedMap() {
        const stored = GM_getValue(VIEWED_KEY, null);
        if (!stored || typeof stored !== 'object' || Array.isArray(stored)) {
            return {};
        }
        return {...stored};
    }

    function notify(message) {
        GM_notification({
            title: '已浏览',
            text: message,
            timeout: 2500,
        });
    }

    function resourceIdFromHref(href) {
        try {
            const route = parseRoute(new URL(href, location.origin).pathname);
            return route?.type === 'resources' ? route.id : '';
        } catch (error) {
            return '';
        }
    }

    function boardIdFromHref(href) {
        try {
            const route = parseRoute(new URL(href, location.origin).pathname);
            return route?.type === 'boards' ? route.id : '';
        } catch (error) {
            return '';
        }
    }

    function getResourceLinks(root = document) {
        return [...root.querySelectorAll('a[href*="/resources/"]')]
            .map((link) => ({
                link,
                resourceId: resourceIdFromHref(link.getAttribute('href')),
            }))
            .filter((item) => item.resourceId);
    }

    function getBoardIdForResource() {
        const firstPost = document.querySelector('#first-post');
        const root = document.querySelector('#main-content') || document;
        const candidates = [...root.querySelectorAll('a[href*="/boards/"]')]
            .map((link) => ({
                link,
                boardId: boardIdFromHref(link.getAttribute('href')),
            }))
            .filter((item) => item.boardId)
            .filter((item) => !firstPost || !firstPost.contains(item.link))
            .filter((item) => {
                if (!firstPost) {
                    return true;
                }
                return Boolean(
                    item.link.compareDocumentPosition(firstPost)
                    & Node.DOCUMENT_POSITION_FOLLOWING,
                );
            });

        return candidates.at(-1)?.boardId || lastBoardId || '';
    }

    function recordCurrentResource() {
        const route = currentRoute();
        if (!route || route.type !== 'resources') {
            notify('请先打开资源页再记录。');
            return;
        }

        const boardId = getBoardIdForResource();
        if (!boardId) {
            notify('无法识别当前资源所属板块，请先从板块页进入。');
            return;
        }

        const viewed = readViewedMap();
        viewed[boardId] = route.id;
        GM_setValue(VIEWED_KEY, viewed);
        notify('已记录当前资源。');
    }

    function syncMenu(route) {
        if (route?.type === 'resources') {
            if (menuId === null) {
                menuId = GM_registerMenuCommand('记录', recordCurrentResource);
            }
            return;
        }
        if (menuId !== null) {
            GM_unregisterMenuCommand(menuId);
            menuId = null;
        }
    }

    function ensureStyles() {
        if (stylesAdded) {
            return;
        }
        GM_addStyle(`
            .x1080x-viewed-overlay {
                position: absolute !important;
                inset: 0 !important;
                z-index: 2147483647 !important;
                display: block !important;
                box-sizing: border-box !important;
                border: 4px solid #ef233c !important;
                border-radius: inherit !important;
                background: rgba(239, 35, 60, .14) !important;
                box-shadow:
                    inset 0 0 0 1px rgba(255, 255, 255, .72),
                    0 0 0 1px rgba(153, 27, 27, .9) !important;
                pointer-events: none !important;
            }

            .x1080x-viewed-card {
                isolation: isolate !important;
            }

            #x1080x-viewed-reminder {
                position: fixed;
                top: 50px;
                left: 50%;
                z-index: 2147483647;
                padding: 10px 20px;
                color: #fff;
                background: rgba(0, 0, 0, .8);
                border-radius: 8px;
                box-shadow: 0 4px 8px rgba(0, 0, 0, .2);
                font-size: 16px;
                line-height: 1.5;
                pointer-events: none;
                transform: translateX(-50%);
            }
        `);
        stylesAdded = true;
    }

    function removeCardMark(card) {
        if (!card) {
            return;
        }
        card.querySelector('.x1080x-viewed-overlay')?.remove();
        card.classList.remove('x1080x-viewed-card');
        card.removeAttribute('data-x1080x-viewed');
        if (card.dataset.x1080xViewedPositionAdjusted === 'true') {
            if (card.style.position === 'relative') {
                card.style.position = card.dataset.x1080xViewedOriginalPosition || '';
            }
            delete card.dataset.x1080xViewedPositionAdjusted;
            delete card.dataset.x1080xViewedOriginalPosition;
        }
    }

    function addCardMark(card) {
        let overlay = card.querySelector('.x1080x-viewed-overlay');
        if (!overlay) {
            if (getComputedStyle(card).position === 'static') {
                card.dataset.x1080xViewedOriginalPosition = card.style.position;
                card.dataset.x1080xViewedPositionAdjusted = 'true';
                card.style.position = 'relative';
            }
            overlay = document.createElement('span');
            overlay.className = 'x1080x-viewed-overlay';
            overlay.setAttribute('aria-hidden', 'true');
            overlay.dataset.x1080xViewedOverlay = 'true';
            card.appendChild(overlay);
        }
        card.classList.add('x1080x-viewed-card');
        card.setAttribute('data-x1080x-viewed', 'true');
        return overlay;
    }

    function cleanupMark() {
        removeCardMark(activeMark?.card);
        document.querySelectorAll('.x1080x-viewed-card').forEach(removeCardMark);
        document.querySelectorAll('.x1080x-viewed-overlay').forEach((overlay) => overlay.remove());
        hideReminder();
        if (followUp) {
            followUp.controller.abort();
            followUp = null;
        }
        activeMark = null;
    }

    function containsOnlyResource(element, resourceId) {
        const resourceIds = new Set(
            [...element.querySelectorAll('a[href*="/resources/"]')]
                .map((link) => resourceIdFromHref(link.getAttribute('href')))
                .filter(Boolean),
        );
        return resourceIds.size === 1 && resourceIds.has(String(resourceId));
    }

    function hasCardCover(element) {
        return Boolean(
            element.matches('img, picture, video')
            || element.querySelector('img, picture, video'),
        );
    }

    function hasCardTitle(element) {
        return Boolean(
            element.querySelector(
                'h1, h2, h3, h4, h5, h6, '
                + '[class*="title"], [class*="name"], [data-title]',
            )
            || element.textContent.trim().length >= 4
        );
    }

    function findCardContainer(link, resourceId) {
        const semantic = link.closest('article, li, [role="article"], [data-resource-id]');
        if (
            semantic
            && !semantic.matches('.is-sticky')
            && containsOnlyResource(semantic, resourceId)
            && hasCardCover(semantic)
            && hasCardTitle(semantic)
        ) {
            return semantic;
        }

        let candidate = link;
        let node = link.parentElement;
        let depth = 0;
        while (
            node
            && node !== document.body
            && depth < 12
            && !node.matches('main, #main-content')
        ) {
            if (!containsOnlyResource(node, resourceId)) {
                break;
            }
            if (node.matches('.is-sticky') || getComputedStyle(node).display === 'contents') {
                node = node.parentElement;
                depth++;
                continue;
            }
            candidate = node;
            if (hasCardCover(node) && hasCardTitle(node)) {
                break;
            }
            node = node.parentElement;
            depth++;
        }
        return candidate;
    }

    function hideReminder() {
        document.getElementById('x1080x-viewed-reminder')?.remove();
    }

    function showReminder() {
        let reminder = document.getElementById('x1080x-viewed-reminder');
        if (reminder) {
            return;
        }
        reminder = document.createElement('div');
        reminder.id = 'x1080x-viewed-reminder';
        reminder.textContent = '已浏览';
        document.body.appendChild(reminder);
    }

    function firstPageResourceId(documentRoot) {
        const root = documentRoot.querySelector('#main-content') || documentRoot;
        return getResourceLinks(root)
            .find((item) => !item.link.closest('.is-sticky'))?.resourceId || '';
    }

    function advanceViewedRecord(boardId, resourceId) {
        if (followUp) {
            return;
        }

        const key = `${boardId}:${resourceId}`;
        const controller = new AbortController();
        const state = {key, controller};
        followUp = state;
        const timeout = setTimeout(() => controller.abort(), FOLLOW_UP_TIMEOUT);

        fetch(`/boards/${encodeURIComponent(boardId)}?page=1`, {
            cache: 'no-store',
            credentials: 'same-origin',
            signal: controller.signal,
        })
            .then((response) => {
                if (!response.ok) {
                    throw new Error(`HTTP ${response.status}`);
                }
                return response.text();
            })
            .then((html) => {
                const route = currentRoute();
                if (
                    controller.signal.aborted
                    || route?.type !== 'boards'
                    || route.id !== boardId
                    || activeMark?.key !== key
                ) {
                    return;
                }

                const parsed = new DOMParser().parseFromString(html, 'text/html');
                const nextResourceId = firstPageResourceId(parsed);
                if (!nextResourceId) {
                    return;
                }

                const viewed = readViewedMap();
                if (String(viewed[boardId] ?? '') !== String(resourceId)) {
                    return;
                }
                viewed[boardId] = nextResourceId;
                GM_setValue(VIEWED_KEY, viewed);
            })
            .catch((error) => {
                if (!controller.signal.aborted) {
                    console.warn('[x1080x-record-viewed] failed to advance record', error);
                }
            })
            .finally(() => {
                clearTimeout(timeout);
                if (followUp === state) {
                    followUp = null;
                }
            });
    }

    function reconcileBoard(route) {
        const viewed = readViewedMap();
        const recordId = activeMark?.boardId === route.id
            ? activeMark.resourceId
            : String(viewed[route.id] ?? '');
        if (!recordId) {
            cleanupMark();
            return;
        }

        const matchingResource = getResourceLinks()
            .find((item) => item.resourceId === recordId);
        if (!matchingResource) {
            removeCardMark(activeMark?.card);
            hideReminder();
            if (activeMark?.boardId !== route.id) {
                activeMark = null;
            }
            return;
        }

        if (!activeMark || activeMark.boardId !== route.id) {
            cleanupMark();
            activeMark = {
                boardId: route.id,
                resourceId: recordId,
                key: `${route.id}:${recordId}`,
                card: null,
                overlay: null,
                followUpStarted: false,
            };
        }

        const card = findCardContainer(matchingResource.link, recordId);
        if (activeMark.card !== card) {
            removeCardMark(activeMark.card);
            activeMark.card = card;
            activeMark.overlay = addCardMark(card);
        } else if (!activeMark.overlay?.isConnected) {
            activeMark.overlay = addCardMark(card);
        }

        showReminder();
        if (!activeMark.followUpStarted) {
            activeMark.followUpStarted = true;
            advanceViewedRecord(route.id, recordId);
        }
    }

    function reconcilePage() {
        const route = trackCurrentRoute();
        syncMenu(route);
        if (!pageLoadReady) {
            return;
        }
        if (route?.type !== 'boards') {
            cleanupMark();
            return;
        }

        ensureStyles();
        reconcileBoard(route);
    }

    function scheduleReconcile(delay = RECONCILE_DELAY) {
        if (typeof delay !== 'number') {
            delay = RECONCILE_DELAY;
        }
        const route = trackCurrentRoute();
        rememberBoardRoute(route);
        clearTimeout(reconcileTimer);
        reconcileTimer = setTimeout(reconcilePage, delay);
    }

    function scheduleInitialHydration() {
        if (pageLoadReady) {
            scheduleReconcile();
            return;
        }
        if (hydrationTimer) {
            return;
        }
        hydrationTimer = setTimeout(() => {
            hydrationTimer = null;
            if (document.readyState !== 'complete') {
                return;
            }
            pageLoadReady = true;
            reconcilePage();
        }, HYDRATION_DELAY);
    }

    const observer = new MutationObserver(scheduleReconcile);
    observer.observe(document, {childList: true, subtree: true});
    window.addEventListener('popstate', scheduleReconcile);
    window.addEventListener('pageshow', function () {
        if (document.readyState === 'complete') {
            scheduleInitialHydration();
        }
        scheduleReconcile();
    });
    window.addEventListener('load', scheduleInitialHydration, {once: true});

    if (pageLoadReady) {
        scheduleInitialHydration();
    }
})();
