const TelegramBotModule = require('node-telegram-bot-api');
const TelegramBot = TelegramBotModule.default || TelegramBotModule;
const WebSocket = require('ws');

// 🔥 TOKEN BOT TELEGRAM CHÍNH XÁC CỦA SẾP
const TOKEN = '8689114890:AAHAUvHnFQiGKdIs-KDGNx7y6mT2eSdJJ5w';
const bot = new TelegramBot(TOKEN, { polling: true });

const users = {};
const userStates = {};
let masterWebSocket = null;

// ==========================================
// 1. KẾT NỐI WEBSOCKET SANG TRẠM MẸ
// ==========================================
function connectToMasterHub() {
    const wsUrl = 'wss://hendy-server-pro-production.up.railway.app'; 
    const ws = new WebSocket(wsUrl);
    ws.on('open', () => { console.log('⚡ Bot đã kết nối với Trạm Mẹ thành công!'); masterWebSocket = ws; });
    ws.on('close', () => { masterWebSocket = null; setTimeout(connectToMasterHub, 5000); });
    ws.on('error', () => {});
}
connectToMasterHub();

// ==========================================
// 2. LỆNH /START - TRANG CHỦ TELEGRAM BOT
// ==========================================
bot.onText(/\/start/, (msg) => {
    const chatId = msg.chat.id;
    const user = msg.from;

    if (!users[chatId]) {
        users[chatId] = {
            name: user.first_name || 'Khách',
            balance: 1501,
            voucher: 0,
            wonCodes: [], 
            linkedAccounts: { SC88: [], C168: [], CM88: [], F8BET: [] }
        };
    }

    const u = users[chatId];
    const welcomeMessage = `
🤖 *BOT HENDY CYBERTECH 2026* [BOT CHÍNH] 🚀
Buổi chiều vui vẻ nhé, *${u.name}* (ID: \`${chatId}\`)
--------------------------------------------------
💎 *VIP 0*

💰 **Ví Chính:** \`${u.balance.toLocaleString()} VNĐ\`
🎁 **Ví Voucher:** \`${u.voucher.toLocaleString()} VNĐ\`
--------------------------------------------------
👉 Trang Chủ Website: https://hendy-cybertech.com
    `;

    bot.sendMessage(chatId, welcomeMessage, {
        parse_mode: 'Markdown',
        reply_markup: {
            inline_keyboard: [
                [{ text: '🎟️ TRUNG TÂM MUA CODE', callback_data: 'buy_code' }],
                [{ text: '💳 NẠP TIỀN', callback_data: 'deposit' }],
                [{ text: '📇 TRUNG TÂM KHÁCH HÀNG', callback_data: 'customer_center' }],
                [{ text: '👥 NHÓM GIAO LƯU', url: 'https://t.me/Hendy_Support_Group' }]
            ]
        }
    });
});

// ==========================================
// 3. XỬ LÝ NÚT BẤM MENU (CALLBACK QUERY)
// ==========================================
bot.on('callback_query', (query) => {
    const chatId = query.message.chat.id;
    const data = query.data;
    const u = users[chatId];

    if (data === 'buy_code') {
        bot.sendMessage(chatId, `
🖤 *TRUNG TÂM MUA CODE*
💎 *TRẠNG THÁI ĐƠN HÀNG:*
- Đơn hàng MINI GAME: Chờ [0] | Hoàn tất [0]
- Đơn hàng CODE MÀN: Chờ [0] | Hoàn tất [0]
        `, {
            parse_mode: 'Markdown',
            reply_markup: {
                inline_keyboard: [
                    [{ text: '🎮 V2 LIÊN KẾT (SC88, C168, CM88, F8BET)', callback_data: 'v2_links' }],
                    [{ text: '🕹️ Trang Live Riêng [QQ88, Hi88, 78Win..]', callback_data: 'live_pages' }],
                    [{ text: '🔙 Quay lại', callback_data: 'back_start' }]
                ]
            }
        });
    }
    else if (data === 'v2_links') {
        const cSC88 = u.linkedAccounts.SC88.length;
        const cC168 = u.linkedAccounts.C168.length;
        const cCM88 = u.linkedAccounts.CM88.length;
        const cF8BET = u.linkedAccounts.F8BET.length;

        bot.sendMessage(chatId, `
MINI GAME
🖤 Chào *${u.name}*
--------------------------------------------------
📊 *Thống Kê Liên Kết:*
• Liên Kết tại SC88: [${cSC88}]
• Liên Kết tại C168: [${cC168}]
• Liên Kết tại CM88: [${cCM88}]
• Liên Kết tại F8BET: [${cF8BET}]
--------------------------------------------------
👉 Chọn trang game bên dưới để quản lý hoặc đặt đơn:
        `, {
            parse_mode: 'Markdown',
            reply_markup: {
                inline_keyboard: [
                    [
                        { text: `🎯 SC88 (${cSC88})`, callback_data: 'manage_SC88' },
                        { text: `🎯 C168 (${cC168})`, callback_data: 'manage_C168' }
                    ],
                    [
                        { text: `🎯 CM88 (${cCM88})`, callback_data: 'manage_CM88' },
                        { text: `🎯 F8BET (${cF8BET})`, callback_data: 'manage_F8BET' }
                    ],
                    [{ text: '📖 HƯỚNG DẪN - CHI TIẾT', callback_data: 'guide_detail' }],
                    [{ text: '🔙 Quay lại', callback_data: 'buy_code' }]
                ]
            }
        });
    }
    else if (data === 'guide_detail') {
        bot.sendMessage(chatId, `
📖 *HƯỚNG DẪN SỬ DỤNG HỆ THỐNG HENDY CYBERTECH*
--------------------------------------------------
1️⃣ *Liên Kết Tài Khoản xem live:* 
   - Chọn trang game muốn liên kết (SC88, C168, CM88, F8BET).
   - Gửi thông tin theo cú pháp: \`Taikhoan | Matkhau | TÊN MINI CODE\`
2️⃣ *Trung Tâm Khách Hàng:* 
   - Xem tổng quan số dư ví, số lượng tài khoản đã liên kết và lịch sử trúng code trực tuyến qua giao diện web.
--------------------------------------------------
💡 *Mọi thắc mắc vui lòng liên hệ @hendyngo hỗ trợ để được giải đáp!*
        `, {
            parse_mode: 'Markdown',
            reply_markup: {
                inline_keyboard: [
                    [{ text: '🔙 Quay lại', callback_data: 'v2_links' }]
                ]
            }
        });
    }
    else if (data.startsWith('manage_')) {
        const brand = data.replace('manage_', '');
        const accounts = u.linkedAccounts[brand] || [];

        let keyboard = [];
        if (accounts.length === 0) {
            bot.sendMessage(chatId, `
📂 *DANH SÁCH TÀI KHOẢN ĐÃ LIÊN KẾT (${brand})*
--------------------------------------------------
Bạn chưa liên kết tài khoản nào tại trang này.
            `, {
                parse_mode: 'Markdown',
                reply_markup: {
                    inline_keyboard: [
                        [{ text: `➕ THÊM LIÊN KẾT | ACC ${brand}`, callback_data: `link_${brand}` }],
                        [{ text: '🔙 Quay lại', callback_data: 'v2_links' }]
                    ]
                }
            });
        } else {
            let msgText = `📂 *DANH SÁCH TÀI KHOẢN ĐÃ LIÊN KẾT (${brand})*\n--------------------------------------------------\n`;
            accounts.forEach((acc, index) => {
                msgText += `${index + 1}. TK: \`${acc.tk}\` - Code: \`${acc.miniCode}\`\n`;
                keyboard.push([{ text: `❌ Xóa ${acc.tk}`, callback_data: `del_${brand}_${index}` }]);
            });

            keyboard.push([{ text: `➕ THÊM LIÊN KẾT | ACC ${brand}`, callback_data: `link_${brand}` }]);
            keyboard.push([{ text: '🔙 Quay lại', callback_data: 'v2_links' }]);

            bot.sendMessage(chatId, msgText, {
                parse_mode: 'Markdown',
                reply_markup: { inline_keyboard: keyboard }
            });
        }
    }
    else if (data.startsWith('del_')) {
        const parts = data.replace('del_', '').split('_');
        const brand = parts[0];
        const index = parseInt(parts[1]);

        if (u.linkedAccounts[brand] && u.linkedAccounts[brand][index]) {
            const removed = u.linkedAccounts[brand].splice(index, 1)[0];
            bot.sendMessage(chatId, `🗑️ Đã xóa tài khoản \`${removed.tk}\` khỏi ${brand}!`, { parse_mode: 'Markdown' });
        }
        bot.answerCallbackQuery(query.id, { text: 'Đã xóa thành công!' });
        return;
    }
    else if (data.startsWith('link_')) {
        const brand = data.replace('link_', '');
        userStates[chatId] = { step: 'WAITING_FOR_CREDENTIALS', brand: brand };
        
        bot.sendMessage(chatId, `
📍 *TRANG: ${brand} MINI GAME*
--------------------------------------------------
🔒 Vui lòng gửi thông tin đăng nhập theo cú pháp:
\`Taikhoan | Matkhau | TÊN MINI CODE\`
*(Ví dụ: taolatudoi | 123456 | VIPROOM)*
        `, { parse_mode: 'Markdown' });
    }
    else if (data === 'deposit') {
        userStates[chatId] = { step: 'WAITING_FOR_DEPOSIT_AMOUNT' };
        bot.sendMessage(chatId, '💵 Nhập số tiền sếp muốn nạp vào ví (Tối thiểu 10.000đ):');
    }
    else if (data === 'customer_center') {
        let linkedList = [];
        Object.keys(u.linkedAccounts || {}).forEach(brand => {
            u.linkedAccounts[brand].forEach(acc => {
                linkedList.push(`[${brand}] ${acc.tk} (${acc.miniCode})`);
            });
        });

        let wonList = u.wonCodes || [];

        const dashboardUrl = `https://ngogiaidy56-eng.github.io/?name=${encodeURIComponent(u.name)}&id=${chatId}&balance=${u.balance}&linked_list=${encodeURIComponent(JSON.stringify(linkedList))}&won_list=${encodeURIComponent(JSON.stringify(wonList))}`;

        bot.sendMessage(chatId, `
📇 *TRUNG TÂM QUẢN LÝ TÀI KHOẢN*
--------------------------------------------------
✅ *Hệ thống đã chuẩn bị link quản lý riêng cho bạn!*
        `, {
            parse_mode: 'Markdown',
            reply_markup: {
                inline_keyboard: [
                    [{ text: '🚀 MỞ TRUNG TÂM KHÁCH HÀNG', url: dashboardUrl }],
                    [{ text: '🔙 Quay lại', callback_data: 'back_start' }]
                ]
            }
        });
    }
    else if (data === 'back_start') {
        bot.sendMessage(chatId, '🏠 Nhắn /start để quay lại bảng điều khiển chính.');
    }

    bot.answerCallbackQuery(query.id);
});

// ==========================================
// 4. XỬ LÝ NHẬP LIỆU VĂN BẢN
// ==========================================
bot.on('message', (msg) => {
    const chatId = msg.chat.id;
    const text = msg.text;
    if (!text || text.startsWith('/')) return;
    const u = users[chatId];

    if (userStates[chatId]?.step === 'WAITING_FOR_CREDENTIALS') {
        const brand = userStates[chatId].brand;
        const parts = text.split('|').map(p => p.trim());

        if (parts.length >= 3) {
            const tk = parts[0];
            const mk = parts[1];
            const miniCode = parts[2];

            if (!u.linkedAccounts[brand]) u.linkedAccounts[brand] = [];
            u.linkedAccounts[brand].push({ tk, mk, miniCode });

            bot.sendMessage(chatId, `✅ *LIÊN KẾT THÀNH CÔNG!*\nTrang: *${brand}*\nTài khoản: \`${tk}\`\nMini Code: \`${miniCode}\``, { parse_mode: 'Markdown' });
            delete userStates[chatId];
        } else {
            bot.sendMessage(chatId, '⚠️ Sai cú pháp! Vui lòng gửi theo mẫu đúng: \`Taikhoan | Matkhau | TÊN MINI CODE\`', { parse_mode: 'Markdown' });
        }
    } 
    else if (userStates[chatId]?.step === 'WAITING_FOR_DEPOSIT_AMOUNT') {
        const amount = parseInt(text.replace(/\D/g, ''));
        if (amount >= 10000) {
            const qrUrl = `https://img.vietqr.io/image/MB-0123456789ABC-compact2.png?amount=${amount}&addInfo=HENDY${chatId}`;
            bot.sendPhoto(chatId, qrUrl, { 
                caption: `⚡ *LỆNH NẠP TIỀN TỰ ĐỘNG*\n💵 Số tiền: \`${amount.toLocaleString()} VNĐ\`\n📝 Nội dung chuyển khoản: \`HENDY${chatId}\``,
                parse_mode: 'Markdown'
            });
            delete userStates[chatId];
        } else {
            bot.sendMessage(chatId, '⚠️ Số tiền nạp tối thiểu là 10.000 VNĐ!');
        }
    }
});

console.log('🤖 Bot Telegram Hendy Cybertech Pro (Ready for Cloud Deployment) đang chạy...');