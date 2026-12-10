import json
import os
import sqlite3
import threading
from pathlib import Path

from flask import Flask, jsonify, request, send_from_directory
import telebot
from telebot.types import InlineKeyboardButton, InlineKeyboardMarkup, LabeledPrice, WebAppInfo

BOT_TOKEN = os.getenv("BOT_TOKEN", "")
WEBAPP_URL = os.getenv("WEBAPP_URL", "https://ballarena-6nlx.onrender.com")
ADMIN_ID = int(os.getenv("ADMIN_ID", "9280263385"))
PORT = int(os.getenv("PORT", "8080"))
CHANNEL_USERNAME = os.getenv("CHANNEL_USERNAME", "@LineCutter")
DB_PATH = Path(__file__).parent / "database.db"
PUBLIC_DIR = Path(__file__).parent / "public"

CATALOG = {
    "effects": {
        "title": "Линии",
        "field": "unlockedEffects",
        "items": [
            ("neon", "Неоновый разрез"),
            ("electric", "Электрическая дуга"),
            ("inferno", "Огненный всплеск"),
            ("crystal", "Кристальный звон"),
            ("prism", "Лазерная призма"),
            ("void", "Чёрная дыра"),
            ("pixel_shatter", "Пиксельный распад [100 ★]"),
            ("incinerate", "Испепеление [150 ★]"),
            ("quantum_glitch", "Квантовый сдвиг [200 ★]"),
            ("supernova_dust", "Звёздная пыль [250 ★]"),
        ],
    },
    "skins": {
        "title": "Персонаж",
        "field": "unlockedSkins",
        "items": [
            ("comet", "Неоновый герой"),
            ("solar", "Солнечный титан"),
            ("emerald", "Изумрудный страж"),
            ("plasma", "Плазменный киборг"),
            ("crimson", "Алый самурай"),
            ("rainbow", "Гипер-звезда"),
            ("saturn_galaxy", "Галактика Сатурна [100 ★]"),
            ("atomic_pulsar", "Атомный пульсар [150 ★]"),
            ("royal_supernova", "Королевская сверхновая [200 ★]"),
            ("chronosphere", "Хроносфера [250 ★]"),
        ],
    },
    "weapons": {
        "title": "Оружие",
        "field": "unlockedWeapons",
        "items": [
            ("steel", "Закалённая сталь"),
            ("cobalt", "Кобальт"),
            ("flame", "Магма"),
            ("amethyst", "Аметист"),
            ("jade", "Нефритовый сплав"),
            ("obsidian_gold", "Чёрное золото"),
            ("cyber_chrome", "Кибер-хром [100 ★]"),
            ("starforged", "Звёздная ковка [150 ★]"),
            ("plasma_arsenal", "Плазменный арсенал [200 ★]"),
            ("chrono_weapon", "Хроно-арсенал [250 ★]"),
        ],
    },
    "clothes": {
        "title": "Одежда",
        "field": "unlockedClothes",
        "items": [
            ("cap", "Уличная кепка"),
            ("ninja_band", "Повязка ниндзя"),
            ("tophat", "Цилиндр"),
            ("bomber", "Неоновый бомбер"),
            ("leather_jacket", "Кожанка"),
            ("cargo_pants", "Карго-штаны"),
            ("neon_joggers", "Неон-джоггеры"),
            ("shadow_cape", "Плащ теней"),
            ("crimson_cape", "Алый плащ"),
            ("star_crown", "Корона галактики [100 ★]"),
            ("cyber_armor", "Кибер-куртка [150 ★]"),
            ("titan_greaves", "Титановые поножи [200 ★]"),
            ("chrono_mantle", "Хроно-мантия [250 ★]"),
        ],
    },
    "pets": {
        "title": "Петы и дроны",
        "field": "unlockedPets",
        "items": [
            ("spark_drone", "Мини-дрон"),
            ("cyber_owl", "Кибер-сова"),
            ("fire_fox", "Огненный лис"),
            ("void_orb", "Сфера пустоты"),
            ("titan_bot", "Бот-титан"),
            ("neon_phoenix", "Неоновый феникс [100 ★]"),
            ("star_dragon", "Звёздный дракон [150 ★]"),
            ("quantum_drone", "Квантовый дрон [200 ★]"),
            ("chrono_angel", "Хроно-страж [250 ★]"),
        ],
    },
}

import re

STARS_ITEMS = {}
for _cat_key, _cat_data in CATALOG.items():
    for _item_id, _item_label in _cat_data["items"]:
        _m = re.search(r"\[(\d+)\s*★\]", _item_label)
        if _m:
            _clean_name = re.sub(r"\s*\[\d+\s*★\]", "", _item_label).strip()
            STARS_ITEMS[(_cat_key, _item_id)] = (_clean_name, int(_m.group(1)))


db_lock = threading.Lock()


def get_conn():
    conn = sqlite3.connect(DB_PATH, check_same_thread=False)
    conn.row_factory = sqlite3.Row
    return conn


def init_db():
    with db_lock:
        conn = get_conn()
        conn.execute(
            """
            CREATE TABLE IF NOT EXISTS players (
                player_id TEXT PRIMARY KEY,
                player_name TEXT DEFAULT '',
                coins INTEGER DEFAULT 0,
                lines_level INTEGER DEFAULT 0,
                coins_level INTEGER DEFAULT 0,
                total_broken INTEGER DEFAULT 0,
                unlocked_effects TEXT DEFAULT '["neon"]',
                unlocked_skins TEXT DEFAULT '["comet"]',
                unlocked_weapons TEXT DEFAULT '["steel"]',
                unlocked_clothes TEXT DEFAULT '[]',
                unlocked_pets TEXT DEFAULT '[]',
                referred_by TEXT DEFAULT '',
                referrals_count INTEGER DEFAULT 0,
                updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
            )
            """
        )
        conn.execute(
            """
            CREATE TABLE IF NOT EXISTS admin_logs (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                admin_id TEXT,
                target_id TEXT,
                action TEXT,
                detail TEXT,
                created_at DATETIME DEFAULT CURRENT_TIMESTAMP
            )
            """
        )
        for col_def in (
            "unlocked_pets TEXT DEFAULT '[]'",
            "referred_by TEXT DEFAULT ''",
            "referrals_count INTEGER DEFAULT 0",
        ):
            try:
                conn.execute(f"ALTER TABLE players ADD COLUMN {col_def}")
            except Exception:
                pass
        conn.commit()
        conn.close()


def ensure_player(conn, player_id: str):
    row = conn.execute("SELECT * FROM players WHERE player_id = ?", (str(player_id),)).fetchone()
    if row is None:
        conn.execute("INSERT INTO players (player_id) VALUES (?)", (str(player_id),))
        conn.commit()
        row = conn.execute("SELECT * FROM players WHERE player_id = ?", (str(player_id),)).fetchone()
    return row


def row_to_dict(row):
    return {
        "playerId": row["player_id"],
        "playerName": row["player_name"],
        "coins": row["coins"],
        "linesLevel": row["lines_level"],
        "coinsLevel": row["coins_level"],
        "totalBroken": row["total_broken"],
        "unlockedEffects": json.loads(row["unlocked_effects"] or '["neon"]'),
        "unlockedSkins": json.loads(row["unlocked_skins"] or '["comet"]'),
        "unlockedWeapons": json.loads(row["unlocked_weapons"] or '["steel"]'),
        "unlockedClothes": json.loads(row["unlocked_clothes"] or "[]"),
        "unlockedPets": json.loads(row["unlocked_pets"] or "[]"),
        "referralsCount": row["referrals_count"] or 0,
    }


def grant_item_to_player(target_id: str, cat_key: str, item_id: str, admin_id: int):
    col_map = {
        "effects": "unlocked_effects",
        "skins": "unlocked_skins",
        "weapons": "unlocked_weapons",
        "clothes": "unlocked_clothes",
        "pets": "unlocked_pets",
    }
    col = col_map[cat_key]
    with db_lock:
        conn = get_conn()
        row = ensure_player(conn, target_id)
        arr = json.loads(row[col] or "[]")
        if item_id not in arr:
            arr.append(item_id)
        conn.execute(
            f"UPDATE players SET {col} = ?, updated_at = CURRENT_TIMESTAMP WHERE player_id = ?",
            (json.dumps(arr), str(target_id)),
        )
        conn.execute(
            "INSERT INTO admin_logs (admin_id, target_id, action, detail) VALUES (?, ?, ?, ?)",
            (str(admin_id), str(target_id), f"GRANT_{cat_key.upper()}", item_id),
        )
        conn.commit()
        conn.close()


# --- Flask HTTP Server + Mini App API ---
app = Flask(__name__)


@app.get("/")
def index():
    return send_from_directory(PUBLIC_DIR, "index.html")


@app.get("/api/player")
def api_get_player():
    tg_id = request.args.get("tgId", "").strip()
    if not tg_id:
        return jsonify({"error": "tgId required"}), 400
    with db_lock:
        conn = get_conn()
        row = ensure_player(conn, tg_id)
        data = row_to_dict(row)
        conn.close()
    return jsonify(data)


@app.post("/api/player")
def api_save_player():
    body = request.get_json(silent=True) or {}
    tg_id = str(body.get("playerId", "")).strip()
    if not tg_id:
        return jsonify({"error": "playerId required"}), 400
    with db_lock:
        conn = get_conn()
        row = ensure_player(conn, tg_id)
        cur = row_to_dict(row)
        merge = lambda a, b: list(dict.fromkeys((a or []) + (b or [])))
        conn.execute(
            """
            UPDATE players
            SET player_name = ?, coins = ?, lines_level = ?, coins_level = ?, total_broken = ?,
                unlocked_effects = ?, unlocked_skins = ?, unlocked_weapons = ?, unlocked_clothes = ?, unlocked_pets = ?,
                updated_at = CURRENT_TIMESTAMP
            WHERE player_id = ?
            """,
            (
                str(body.get("playerName", cur["playerName"]))[:64],
                int(body.get("coins", cur["coins"])),
                int(body.get("linesLevel", cur["linesLevel"])),
                int(body.get("coinsLevel", cur["coinsLevel"])),
                int(body.get("totalBroken", cur["totalBroken"])),
                json.dumps(merge(cur["unlockedEffects"], body.get("unlockedEffects"))),
                json.dumps(merge(cur["unlockedSkins"], body.get("unlockedSkins"))),
                json.dumps(merge(cur["unlockedWeapons"], body.get("unlockedWeapons"))),
                json.dumps(merge(cur["unlockedClothes"], body.get("unlockedClothes"))),
                json.dumps(merge(cur["unlockedPets"], body.get("unlockedPets"))),
                tg_id,
            ),
        )
        conn.commit()
        conn.close()
    return jsonify({"ok": True})


@app.post("/api/stars-invoice")
def api_create_stars_invoice():
    if not BOT_TOKEN or BOT_TOKEN == "YOUR_BOT_TOKEN_HERE":
        return jsonify({"ok": False, "error": "Бот не настроен: отсутствует BOT_TOKEN."}), 500
    body = request.get_json(silent=True) or {}
    tg_id = str(body.get("playerId", "")).strip()
    cat_key = str(body.get("category", "")).strip()
    item_id = str(body.get("itemId", "")).strip()
    if not tg_id or not cat_key or not item_id:
        return jsonify({"ok": False, "error": "Неверные параметры чека."}), 400
    star_entry = STARS_ITEMS.get((cat_key, item_id))
    if not star_entry:
        return jsonify({"ok": False, "error": "Товар не найден или не продаётся за Stars."}), 400

    item_title, stars_amount = star_entry
    payload = json.dumps({"tgId": tg_id, "cat": cat_key, "itemId": item_id}, separators=(",", ":"))
    try:
        invoice_url = bot.create_invoice_link(
            title=item_title[:32],
            description=f"Покупка предмета «{item_title}» в Line Cutter",
            payload=payload,
            provider_token="",
            currency="XTR",
            prices=[LabeledPrice(label=item_title[:32], amount=stars_amount)],
        )
        if not invoice_url:
            return jsonify({"ok": False, "error": "Не удалось создать счёт оплаты."}), 500
        return jsonify({"ok": True, "invoiceUrl": invoice_url})
    except Exception as exc:
        return jsonify({"ok": False, "error": f"Ошибка создания чека: {exc}"}), 500


# --- Telegram Bot ---
bot = telebot.TeleBot(BOT_TOKEN)
pending_grants = {}
pending_refs = {}


def build_categories_kb():
    kb = InlineKeyboardMarkup(row_width=2)
    kb.add(
        InlineKeyboardButton("Линии", callback_data="cat:effects"),
        InlineKeyboardButton("Персонаж", callback_data="cat:skins"),
        InlineKeyboardButton("Оружие", callback_data="cat:weapons"),
        InlineKeyboardButton("Одежда", callback_data="cat:clothes"),
        InlineKeyboardButton("Петы и дроны", callback_data="cat:pets"),
    )
    return kb


def is_subscribed(user_id: int) -> bool:
    try:
        member = bot.get_chat_member(CHANNEL_USERNAME, user_id)
        return member.status in ("member", "administrator", "creator")
    except Exception:
        return False


def apply_referral_if_needed(user_id: int):
    inviter_id = pending_refs.pop(user_id, None)
    if not inviter_id or str(inviter_id) == str(user_id):
        return None
    with db_lock:
        conn = get_conn()
        row = ensure_player(conn, str(user_id))
        if row["referred_by"]:
            conn.close()
            return None
        inviter = ensure_player(conn, str(inviter_id))
        conn.execute(
            "UPDATE players SET referred_by = ?, coins = coins + 5000 WHERE player_id = ?",
            (str(inviter_id), str(user_id)),
        )
        conn.execute(
            "UPDATE players SET coins = coins + 10000, referrals_count = referrals_count + 1 WHERE player_id = ?",
            (str(inviter_id),),
        )
        conn.commit()
        conn.close()
    try:
        bot.send_message(int(inviter_id), "По вашей ссылке зашёл новый игрок! Вы получили +10 000 монет.")
    except Exception:
        pass
    return inviter_id


def build_main_menu_kb():
    kb = InlineKeyboardMarkup(row_width=1)
    kb.add(
        InlineKeyboardButton("Играть", web_app=WebAppInfo(url=WEBAPP_URL)),
        InlineKeyboardButton("Пригласить друга (+10 000 монет)", callback_data="my_ref"),
    )
    return kb


def send_main_menu(chat_id: int, user_id: int = None):
    if user_id:
        applied = apply_referral_if_needed(user_id)
        if applied:
            bot.send_message(chat_id, "Вы активировали реферальный бонус: +5 000 монет!")
    bot.send_message(
        chat_id,
        "Добро пожаловать\nНажмите кнопку ниже, чтобы начать играть",
        reply_markup=build_main_menu_kb(),
    )


def send_subscribe_prompt(chat_id: int):
    kb = InlineKeyboardMarkup(row_width=1)
    ch_link = f"https://t.me/{CHANNEL_USERNAME.lstrip('@')}"
    kb.add(
        InlineKeyboardButton(f"Подписаться на {CHANNEL_USERNAME}", url=ch_link),
        InlineKeyboardButton("Проверить подписку", callback_data="check_sub"),
    )
    bot.send_message(
        chat_id,
        f"Чтобы играть, сначала подпишитесь на наш Telegram-канал {CHANNEL_USERNAME}.\n"
        "Без подписки доступ к игре закрыт. После подписки нажмите кнопку ниже:",
        reply_markup=kb,
    )


@bot.message_handler(commands=["start"])
def handle_start(message):
    parts = (message.text or "").split()
    if len(parts) > 1 and parts[1].startswith("ref_"):
        ref_id = parts[1][4:].strip()
        if ref_id.isdigit() and int(ref_id) != message.from_user.id:
            pending_refs[message.from_user.id] = ref_id
    if is_subscribed(message.from_user.id):
        send_main_menu(message.chat.id, message.from_user.id)
    else:
        send_subscribe_prompt(message.chat.id)


@bot.message_handler(commands=["ref"])
def handle_ref_cmd(message):
    me = bot.get_me()
    with db_lock:
        conn = get_conn()
        row = ensure_player(conn, str(message.from_user.id))
        cnt = row["referrals_count"] or 0
        conn.close()
    link = f"https://t.me/{me.username}?start=ref_{message.from_user.id}"
    bot.send_message(
        message.chat.id,
        f"Ваша реферальная ссылка:\n{link}\n\n"
        f"Приглашено друзей: {cnt}\n"
        "За каждого друга вы получаете +10 000 монет, а друг +5 000 монет!",
    )


@bot.callback_query_handler(func=lambda call: call.data == "my_ref")
def handle_ref_btn(call):
    bot.answer_callback_query(call.id)
    me = bot.get_me()
    with db_lock:
        conn = get_conn()
        row = ensure_player(conn, str(call.from_user.id))
        cnt = row["referrals_count"] or 0
        conn.close()
    link = f"https://t.me/{me.username}?start=ref_{call.from_user.id}"
    bot.send_message(
        call.message.chat.id,
        f"Ваша реферальная ссылка:\n{link}\n\n"
        f"Приглашено друзей: {cnt}\n"
        "За каждого друга вы получаете +10 000 монет, а друг +5 000 монет!",
    )


@bot.callback_query_handler(func=lambda call: call.data == "check_sub")
def handle_check_sub(call):
    if is_subscribed(call.from_user.id):
        bot.answer_callback_query(call.id, "Подписка подтверждена!")
        applied = apply_referral_if_needed(call.from_user.id)
        if applied:
            bot.send_message(call.message.chat.id, "Вы активировали реферальный бонус: +5 000 монет!")
        bot.edit_message_text(
            "Добро пожаловать\nНажмите кнопку ниже, чтобы начать играть",
            call.message.chat.id,
            call.message.message_id,
            reply_markup=build_main_menu_kb(),
        )
    else:
        bot.answer_callback_query(
            call.id,
            f"Вы ещё не подписались на {CHANNEL_USERNAME}!",
            show_alert=True,
        )


@bot.message_handler(commands=["admin"])
def handle_admin(message):
    if message.from_user.id != ADMIN_ID:
        bot.reply_to(message, "Доступ запрещён.")
        return
    pending_grants.pop(message.from_user.id, None)
    bot.send_message(
        message.chat.id,
        "Админ-панель. Выберите категорию предметов:",
        reply_markup=build_categories_kb(),
    )


@bot.message_handler(commands=["addcoins"])
def handle_add_coins(message):
    if message.from_user.id != ADMIN_ID:
        return
    parts = message.text.split()
    if len(parts) != 3 or not parts[1].isdigit() or not parts[2].lstrip("-").isdigit():
        bot.reply_to(message, "Использование: /addcoins <telegram_id> <сумма>")
        return
    target_id, amount = parts[1], int(parts[2])
    with db_lock:
        conn = get_conn()
        row = ensure_player(conn, target_id)
        new_coins = max(0, row["coins"] + amount)
        conn.execute("UPDATE players SET coins = ? WHERE player_id = ?", (new_coins, target_id))
        conn.execute(
            "INSERT INTO admin_logs (admin_id, target_id, action, detail) VALUES (?, ?, ?, ?)",
            (str(message.from_user.id), target_id, "ADD_COINS", str(amount)),
        )
        conn.commit()
        conn.close()
    bot.reply_to(message, f"Игроку {target_id} начислено {amount} монет (итого: {new_coins}).")


@bot.callback_query_handler(func=lambda call: call.data == "back:cats")
def handle_back_cats(call):
    if call.from_user.id != ADMIN_ID:
        return
    pending_grants.pop(call.from_user.id, None)
    bot.edit_message_text(
        "Админ-панель. Выберите категорию предметов:",
        call.message.chat.id,
        call.message.message_id,
        reply_markup=build_categories_kb(),
    )


@bot.callback_query_handler(func=lambda call: call.data.startswith("cat:"))
def handle_category(call):
    if call.from_user.id != ADMIN_ID:
        return
    cat_key = call.data.split(":", 1)[1]
    cat = CATALOG.get(cat_key)
    if not cat:
        return
    kb = InlineKeyboardMarkup(row_width=1)
    for item_id, item_name in cat["items"]:
        kb.add(InlineKeyboardButton(item_name, callback_data=f"item:{cat_key}:{item_id}"))
    kb.add(InlineKeyboardButton("« Назад к категориям", callback_data="back:cats"))
    bot.edit_message_text(
        f"Категория: {cat['title']}. Выберите предмет (включая донатные):",
        call.message.chat.id,
        call.message.message_id,
        reply_markup=kb,
    )


@bot.callback_query_handler(func=lambda call: call.data.startswith("item:"))
def handle_item_pick(call):
    if call.from_user.id != ADMIN_ID:
        return
    _, cat_key, item_id = call.data.split(":", 2)
    cat = CATALOG.get(cat_key)
    if not cat:
        return
    item_name = dict(cat["items"]).get(item_id, item_id)
    pending_grants[call.from_user.id] = (cat_key, item_id, item_name)
    bot.answer_callback_query(call.id)
    bot.send_message(
        call.message.chat.id,
        f"Выбран предмет: «{item_name}».\nВведите Telegram ID игрока, которому нужно выдать этот предмет:",
    )


@bot.message_handler(func=lambda m: m.from_user.id == ADMIN_ID and m.from_user.id in pending_grants)
def handle_target_id_input(message):
    text = (message.text or "").strip()
    if not text.isdigit():
        bot.reply_to(message, "Введите корректный числовой Telegram ID (например, 9280263385) или /admin для отмены.")
        return
    cat_key, item_id, item_name = pending_grants.pop(message.from_user.id)
    grant_item_to_player(text, cat_key, item_id, message.from_user.id)
    bot.reply_to(
        message,
        f"Готово! Предмет «{item_name}» выдан игроку с Telegram ID {text} и сохранён в базе данных.",
    )


@bot.pre_checkout_query_handler(func=lambda q: True)
def handle_pre_checkout(query):
    try:
        data = json.loads(query.invoice_payload or "{}")
        cat_key = data.get("cat", "")
        item_id = data.get("itemId", "")
        star_entry = STARS_ITEMS.get((cat_key, item_id))
        if not star_entry or query.currency != "XTR" or int(query.total_amount) != star_entry[1]:
            bot.answer_pre_checkout_query(query.id, ok=False, error_message="Чек недействителен или сумма не совпадает.")
            return
        bot.answer_pre_checkout_query(query.id, ok=True)
    except Exception:
        bot.answer_pre_checkout_query(query.id, ok=False, error_message="Ошибка проверки чека.")


@bot.message_handler(content_types=["successful_payment"])
def handle_successful_payment(message):
    sp = message.successful_payment
    if not sp:
        return
    try:
        data = json.loads(sp.invoice_payload or "{}")
        cat_key = data.get("cat", "")
        item_id = data.get("itemId", "")
        tg_id = str(data.get("tgId") or message.from_user.id)
        if (cat_key, item_id) in STARS_ITEMS:
            grant_item_to_player(tg_id, cat_key, item_id, 0)
            item_name = STARS_ITEMS[(cat_key, item_id)][0]
            bot.send_message(message.chat.id, f"Оплата прошла! Предмет «{item_name}» добавлен в вашу коллекцию.")
    except Exception:
        pass


if __name__ == "__main__":
    init_db()
    threading.Thread(
        target=lambda: app.run(host="0.0.0.0", port=PORT, use_reloader=False),
        daemon=True,
    ).start()
    print(f"Server running on http://0.0.0.0:{PORT}")
    if not BOT_TOKEN or BOT_TOKEN == "YOUR_BOT_TOKEN_HERE":
        print("Set BOT_TOKEN environment variable to start Telegram bot polling.")
        threading.Event().wait()
    else:
        bot.infinity_polling(skip_pending=True)
