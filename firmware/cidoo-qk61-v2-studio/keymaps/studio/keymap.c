/* Copyright 2025 CIDOO
 *
 * This program is free software: you can redistribute it and/or modify
 * it under the terms of the GNU General Public License as published by
 * the Free Software Foundation, either version 2 of the License, or
 * (at your option) any later version.
 */
#include QMK_KEYBOARD_H
#include "rdmctmzt_common.h"

enum qk_layers {
    _WIN = 0,
    _MAC,
    _WIN_ADJUST,
    _MAC_ADJUST,
};

enum studio_keycodes {
    ST_SNAP = SAFE_RANGE,
};

_Static_assert(ST_SNAP == 0x7E40, "ST_SNAP must match VIA custom keycode 0x7E40");

const uint16_t PROGMEM keymaps[][MATRIX_ROWS][MATRIX_COLS] = {
    [_WIN] = LAYOUT_tkl_ansi(
        QK_GESC, KC_1,     KC_2,     KC_3,      KC_4,      KC_5,     KC_6,     KC_7,    KC_8,     KC_9,     KC_0,     KC_MINS,  KC_EQL,   KC_BSPC,
        KC_TAB,  KC_Q,     KC_W,     KC_E,      KC_R,      KC_T,     KC_Y,     KC_U,    KC_I,     KC_O,     KC_P,     KC_LBRC,  KC_RBRC,  KC_BSLS,
        KC_CAPS, KC_A,     KC_S,     KC_D,      KC_F,      KC_G,     KC_H,     KC_J,    KC_K,     KC_L,     KC_SCLN,  KC_QUOT,            KC_ENT,
        KC_LSFT, KC_Z,     KC_X,     KC_C,      KC_V,      KC_B,     KC_N,     KC_M,    KC_COMM,  KC_DOT,             KC_SLSH,            KC_RSFT,
        KC_LCTL, KC_LGUI,  KC_LALT,                        KC_SPC,                                KC_RALT,  KC_APP,   KC_RCTL,  MO(2)
    ),
    [_MAC] = LAYOUT_tkl_ansi(
        QK_GESC, KC_1,     KC_2,     KC_3,      KC_4,      KC_5,     KC_6,     KC_7,    KC_8,     KC_9,     KC_0,     KC_MINS,  KC_EQL,   KC_BSPC,
        KC_TAB,  KC_Q,     KC_W,     KC_E,      KC_R,      KC_T,     KC_Y,     KC_U,    KC_I,     KC_O,     KC_P,     KC_LBRC,  KC_RBRC,  KC_BSLS,
        KC_CAPS, KC_A,     KC_S,     KC_D,      KC_F,      KC_G,     KC_H,     KC_J,    KC_K,     KC_L,     KC_SCLN,  KC_QUOT,            KC_ENT,
        KC_LSFT, KC_Z,     KC_X,     KC_C,      KC_V,      KC_B,     KC_N,     KC_M,    KC_COMM,  KC_DOT,             KC_SLSH,            KC_RSFT,
        KC_LCTL, KC_LALT,  KC_LGUI,                        KC_SPC,                                KC_RGUI,  KC_APP,   KC_RCTL,  MO(3)
    ),
    [_WIN_ADJUST] = LAYOUT_tkl_ansi(
        KC_GRV,  KC_F1,    KC_F2,    KC_F3,     KC_F4,     KC_F5,    KC_F6,    KC_F7,   KC_F8,    KC_F9,    KC_F10,   KC_F11,   KC_F12,   EE_CLR,
        KC_TAB,  MD_BLE1,  MD_BLE2,  MD_BLE3,   MD_24G,    KC_PSCR,  KC_SCRL,  KC_PAUS, KC_I,     KC_O,     ST_SNAP,  UG_SPDD,  UG_SPDU,  UG_NEXT,
        KC_CAPS, TO(0),    TO(1),    KC_D,      KC_F,      KC_INS,   KC_HOME,  KC_PGUP, KC_K,     KC_L,     UG_HUED,  UG_HUEU,            KC_ENT,
        KC_LSFT, LOGO_TOG, LOGO_MOD, RM_SATD,   RM_SATU,   KC_DEL,   KC_END,   KC_PGDN, RM_VALD,  RM_VALU,            KC_UP,              QK_BAT,
        KC_LCTL, QK_WLO,   KC_LALT,                        RM_TOGG,                               KC_LEFT,  KC_DOWN,  KC_RGHT,  KC_NO
    ),
    [_MAC_ADJUST] = LAYOUT_tkl_ansi(
        KC_GRV,  KC_BRID,  KC_BRIU,  KC_MCTL,   KC_LPAD,   KC_5,     KC_6,     KC_MPRV, KC_MPLY,  KC_MNXT,  KC_MUTE,  KC_VOLD,  KC_VOLU,  EE_CLR,
        KC_TAB,  MD_BLE1,  MD_BLE2,  MD_BLE3,   MD_24G,    KC_PSCR,  KC_SCRL,  KC_PAUS, KC_I,     KC_O,     ST_SNAP,  UG_SPDD,  UG_SPDU,  UG_NEXT,
        KC_CAPS, TO(0),    TO(1),    KC_D,      KC_F,      KC_INS,   KC_HOME,  KC_PGUP, KC_K,     KC_PGUP,  UG_HUED,  UG_HUEU,            KC_ENT,
        KC_LSFT, LOGO_TOG, LOGO_MOD, RM_SATD,   RM_SATU,   KC_DEL,   KC_END,   KC_PGDN, RM_VALD,  RM_VALU,            KC_UP,              QK_BAT,
        KC_LCTL, KC_LALT,  KC_LGUI,                        RM_TOGG,                               KC_LEFT,  KC_DOWN,  KC_RGHT,  KC_NO
    )
};

#include "md_fc.h"
#include "lib/lib8tion/lib8tion.h"

extern volatile bool g_signalrgb_stream_active;
extern void          via_custom_value_command_kb(uint8_t *data, uint8_t length);

#define QK61_STUDIO_CHANNEL        4
#define STUDIO_FLASH_MAGIC         0x324B5153UL
#define STUDIO_FLASH_VERSION       2
#define STUDIO_FLASH_ADDR          (0x1C000UL - 2UL * 0x200UL) // 0x1BC00 (512B flash page below Keyboard_Info)
#define STUDIO_ART_LEDS            61
#define STUDIO_FLAG_ART_ENABLED    (1U << 0)
#define STUDIO_FLAG_SNAP_KEY_BOUND (1U << 1)
#define STUDIO_FLAG_SNAP_COLOR_SET (1U << 2)

#define STUDIO_SNAP_AXIS_AD        (1U << 0)
#define STUDIO_SNAP_AXIS_WS        (1U << 1)
#define STUDIO_SNAP_AXES_MASK      (STUDIO_SNAP_AXIS_AD | STUDIO_SNAP_AXIS_WS)
#define STUDIO_SNAP_DEFAULT_R      255
#define STUDIO_SNAP_DEFAULT_G      68
#define STUDIO_SNAP_DEFAULT_B      0

#define STUDIO_REMAP_OFFSET ((((SYSCFG->REMAP) & SYSCFG_REMAP_REALBASE_MSK) >> SYSCFG_REMAP_REALBASE_POSS) << 12)

enum {
    STUDIO_VAL_TELEMETRY       = 0x01,
    STUDIO_VAL_NKRO            = 0x02,
    STUDIO_VAL_WIN_LOCK        = 0x03,
    STUDIO_VAL_MAC_WIN_MODE    = 0x04,
    STUDIO_VAL_RGB_IDLE_MIN    = 0x05,
    STUDIO_VAL_SET_ART_CHUNK   = 0x06,
    STUDIO_VAL_GET_ART_CHUNK   = 0x07,
    STUDIO_VAL_ART_COMMIT      = 0x08,
    STUDIO_VAL_LIVE_SYNC       = 0x09,
    STUDIO_VAL_SNAP_TAP        = 0x0A,
    STUDIO_VAL_SNAP_TAP_COLOR  = 0x0B,
    STUDIO_VAL_BOOTLOADER      = 0x7E,
};

typedef struct __attribute__((aligned(4))) {
    uint32_t magic;
    uint8_t  version;
    uint8_t  flags;
    uint8_t  rgb_idle_min;
    uint8_t  checksum;
    uint8_t  art[STUDIO_ART_LEDS][3];
    uint8_t  reserved[5];
} studio_flash_cfg_t;

_Static_assert(sizeof(studio_flash_cfg_t) == 196, "studio_flash_cfg_t must stay 196 bytes");
_Static_assert((sizeof(studio_flash_cfg_t) % 4) == 0, "studio_flash_cfg_t must be 4-byte aligned");
_Static_assert(sizeof(studio_flash_cfg_t) <= 512, "studio_flash_cfg_t must fit 128 words in md_fc_program");

typedef struct {
    uint8_t key_neg;
    uint8_t key_pos;
    bool    neg_phys;
    bool    pos_phys;
    bool    socd_active;
    uint8_t active_key;
} snap_axis_t;

static studio_flash_cfg_t g_studio_cfg;
static uint8_t            g_studio_stage_art[STUDIO_ART_LEDS][3];
static bool               g_studio_idle_sleeping = false;
static bool               g_idle_saved_rgb_on    = false;
static bool               g_pending_bootloader   = false;
static uint32_t           g_bootloader_timer     = 0;
static bool               g_snap_tap_enabled     = false;
static snap_axis_t        g_snap_axes[2]         = {
    {KC_A, KC_D, false, false, false, 0},
    {KC_W, KC_S, false, false, false, 0},
};

static uint8_t studio_calc_checksum(const studio_flash_cfg_t *cfg) {
    const uint8_t *raw = (const uint8_t *)cfg;
    uint8_t        sum = 0x5A;
    for (size_t i = 0; i < sizeof(studio_flash_cfg_t); i++) {
        if (i == offsetof(studio_flash_cfg_t, checksum)) {
            continue;
        }
        sum = (uint8_t)(sum * 33U + raw[i]);
    }
    return sum;
}

static void studio_flash_load(void) {
    const studio_flash_cfg_t *flash_ptr = (const studio_flash_cfg_t *)(STUDIO_FLASH_ADDR - STUDIO_REMAP_OFFSET);
    memcpy(&g_studio_cfg, flash_ptr, sizeof(g_studio_cfg));

    if (g_studio_cfg.magic == STUDIO_FLASH_MAGIC && g_studio_cfg.version == STUDIO_FLASH_VERSION &&
        g_studio_cfg.checksum == studio_calc_checksum(&g_studio_cfg)) {
        if (g_studio_cfg.rgb_idle_min > 60) {
            g_studio_cfg.rgb_idle_min = 60;
        }
        memcpy(g_studio_stage_art, g_studio_cfg.art, sizeof(g_studio_stage_art));
        return;
    }

    memset(&g_studio_cfg, 0, sizeof(g_studio_cfg));
    g_studio_cfg.magic   = STUDIO_FLASH_MAGIC;
    g_studio_cfg.version = STUDIO_FLASH_VERSION;
    g_studio_cfg.checksum = studio_calc_checksum(&g_studio_cfg);
    memset(g_studio_stage_art, 0, sizeof(g_studio_stage_art));
}

static void studio_flash_save(void) {
    static studio_flash_cfg_t write_buf;
    md_fc_ControlTypeDef      para;

    g_studio_cfg.magic    = STUDIO_FLASH_MAGIC;
    g_studio_cfg.version  = STUDIO_FLASH_VERSION;
    g_studio_cfg.checksum = studio_calc_checksum(&g_studio_cfg);

    const uint8_t *flash_ptr = (const uint8_t *)(STUDIO_FLASH_ADDR - STUDIO_REMAP_OFFSET);
    if (memcmp(&g_studio_cfg, flash_ptr, sizeof(g_studio_cfg)) == 0) {
        return;
    }

    memcpy(&write_buf, &g_studio_cfg, sizeof(write_buf));

    __disable_irq();
    md_fc_unlock();
    para.SAddr  = STUDIO_FLASH_ADDR;
    para.SAddrC = ~(STUDIO_FLASH_ADDR);
    md_fc_page_erase(&para);
    md_fc_lock();

    md_fc_unlock();
    para.BCnt    = sizeof(write_buf);
    para.pU32Buf = (uint32_t *)&write_buf;
    para.SAddr   = STUDIO_FLASH_ADDR;
    para.SAddrC  = ~(STUDIO_FLASH_ADDR);
    md_fc_program(&para);
    md_fc_lock();
    __enable_irq();
}

static void studio_wake_rgb_if_sleeping(void) {
    if (g_studio_idle_sleeping) {
        g_studio_idle_sleeping = false;
        if (g_idle_saved_rgb_on) {
            g_idle_saved_rgb_on = false;
            rgb_matrix_enable_noeeprom();
        }
    }
}

static uint8_t studio_get_snap_axes(void) {
    uint8_t axes = g_studio_cfg.reserved[3] & STUDIO_SNAP_AXES_MASK;
    return axes ? axes : STUDIO_SNAP_AXES_MASK;
}

static void studio_get_snap_color(uint8_t *r, uint8_t *g, uint8_t *b) {
    if (g_studio_cfg.flags & STUDIO_FLAG_SNAP_COLOR_SET) {
        *r = g_studio_cfg.reserved[0];
        *g = g_studio_cfg.reserved[1];
        *b = g_studio_cfg.reserved[2];
    } else {
        *r = STUDIO_SNAP_DEFAULT_R;
        *g = STUDIO_SNAP_DEFAULT_G;
        *b = STUDIO_SNAP_DEFAULT_B;
    }
}

static void snap_refresh_logo_leds(void) {
#if LOGO_LED_ENABLE
    Logo_Led_Update();
    if (!rgb_matrix_is_enabled() && !rgb_matrix_get_suspend_state()) {
        rgb_matrix_update_pwm_buffers();
    }
#endif
}

static void snap_reconcile_axis(snap_axis_t *axis, bool active_now) {
    if (axis->socd_active == active_now) {
        return;
    }

    if (active_now) {
        if (axis->neg_phys && axis->pos_phys) {
            unregister_code(axis->key_neg);
            axis->active_key = axis->key_pos;
        } else if (axis->neg_phys) {
            axis->active_key = axis->key_neg;
        } else if (axis->pos_phys) {
            axis->active_key = axis->key_pos;
        } else {
            axis->active_key = 0;
        }
        axis->socd_active = true;
    } else {
        if (axis->neg_phys && axis->active_key != axis->key_neg) {
            register_code(axis->key_neg);
        }
        if (axis->pos_phys && axis->active_key != axis->key_pos) {
            register_code(axis->key_pos);
        }
        axis->active_key  = 0;
        axis->socd_active = false;
    }
}

static void snap_tap_apply(bool enabled, uint8_t axes_mask) {
    uint8_t normalized_axes = axes_mask & STUDIO_SNAP_AXES_MASK;
    if (!normalized_axes) {
        normalized_axes = STUDIO_SNAP_AXES_MASK;
    }

    g_snap_tap_enabled = enabled;
    snap_reconcile_axis(&g_snap_axes[0], enabled && ((normalized_axes & STUDIO_SNAP_AXIS_AD) != 0));
    snap_reconcile_axis(&g_snap_axes[1], enabled && ((normalized_axes & STUDIO_SNAP_AXIS_WS) != 0));
    snap_refresh_logo_leds();
}

static void studio_fill_telemetry(uint8_t *out) {
    uint8_t snap_r = 0;
    uint8_t snap_g = 0;
    uint8_t snap_b = 0;
    studio_get_snap_color(&snap_r, &snap_g, &snap_b);

    memset(out, 0, 29);
    out[0]  = 1;
    out[1]  = Keyboard_Info.Batt_Number;
    out[2]  = es_stdby_pin_state;
    out[3]  = Keyboard_Info.Key_Mode;
    out[4]  = Keyboard_Info.Ble_Channel;
    out[5]  = Keyboard_Info.Nkro;
    out[6]  = Keyboard_Info.Mac_Win_Mode;
    out[7]  = Keyboard_Info.Win_Lock;
    out[8]  = g_studio_cfg.rgb_idle_min;
    out[9]  = g_studio_cfg.flags;
    out[10] = g_signalrgb_stream_active ? 1 : 0;
    out[11] = rgb_matrix_is_enabled() ? 1 : 0;
    out[12] = rgb_matrix_get_mode();
    out[13] = Keyboard_Status.System_Connect_Status;
    out[14] = Keyboard_Info.Logo_On_Off;
    out[15] = Keyboard_Info.Logo_Brightness;
    out[16] = g_studio_idle_sleeping ? 1 : 0;
    out[17] = g_snap_tap_enabled ? 1 : 0;
    out[18] = studio_get_snap_axes();
    out[19] = snap_r;
    out[20] = snap_g;
    out[21] = snap_b;
    out[22] = 1; // Snap Tap feature capability marker
}

static void qk61_studio_via_command(uint8_t *data, uint8_t length) {
    uint8_t  cmd        = data[0];
    uint8_t  value_id   = data[2];
    uint8_t *value_data = &data[3];
    (void)length;

    if (cmd == id_custom_save) {
        studio_flash_save();
        return;
    }

    if (cmd == id_custom_get_value) {
        switch (value_id) {
            case STUDIO_VAL_TELEMETRY:
                studio_fill_telemetry(value_data);
                return;
            case STUDIO_VAL_NKRO:
                value_data[0] = Keyboard_Info.Nkro;
                return;
            case STUDIO_VAL_WIN_LOCK:
                value_data[0] = Keyboard_Info.Win_Lock;
                return;
            case STUDIO_VAL_MAC_WIN_MODE:
                value_data[0] = Keyboard_Info.Mac_Win_Mode;
                return;
            case STUDIO_VAL_RGB_IDLE_MIN:
                value_data[0] = g_studio_cfg.rgb_idle_min;
                return;
            case STUDIO_VAL_SNAP_TAP:
                value_data[0] = g_snap_tap_enabled ? 1 : 0;
                value_data[1] = studio_get_snap_axes();
                return;
            case STUDIO_VAL_SNAP_TAP_COLOR:
                studio_get_snap_color(&value_data[0], &value_data[1], &value_data[2]);
                return;
            case STUDIO_VAL_GET_ART_CHUNK: {
                uint8_t start = value_data[0];
                uint8_t count = value_data[1];
                if (start >= STUDIO_ART_LEDS || count == 0 || count > 8 || (start + count) > STUDIO_ART_LEDS) {
                    data[0] = id_unhandled;
                    return;
                }
                for (uint8_t i = 0; i < count; i++) {
                    value_data[2 + i * 3]     = g_studio_cfg.art[start + i][0];
                    value_data[2 + i * 3 + 1] = g_studio_cfg.art[start + i][1];
                    value_data[2 + i * 3 + 2] = g_studio_cfg.art[start + i][2];
                }
                return;
            }
            default:
                data[0] = id_unhandled;
                return;
        }
    }

    if (cmd == id_custom_set_value) {
        switch (value_id) {
            case STUDIO_VAL_NKRO:
                if (value_data[0]) {
                    es_change_qmk_nkro_mode_enable();
                    Keyboard_Info.Nkro = INIT_ALL_KEY;
                } else {
                    es_change_qmk_nkro_mode_disable();
                    Keyboard_Info.Nkro = INIT_SIX_KEY;
                }
                Save_Flash_Set();
                value_data[0] = Keyboard_Info.Nkro;
                return;

            case STUDIO_VAL_WIN_LOCK:
                if (Keyboard_Info.Mac_Win_Mode == INIT_WIN_MODE) {
                    Keyboard_Info.Win_Lock = value_data[0] ? INIT_WIN_LOCK : INIT_WIN_NLOCK;
                } else {
                    Keyboard_Info.Win_Lock = INIT_WIN_NLOCK;
                }
                Save_Flash_Set();
                value_data[0] = Keyboard_Info.Win_Lock;
                return;

            case STUDIO_VAL_MAC_WIN_MODE:
                if (value_data[0]) {
                    Keyboard_Info.Mac_Win_Mode = INIT_MAC_MODE;
                    Keyboard_Info.Win_Lock     = INIT_WIN_NLOCK;
                    layer_on(1);
                } else {
                    Keyboard_Info.Mac_Win_Mode = INIT_WIN_MODE;
                    layer_off(1);
                }
                Save_Flash_Set();
                value_data[0] = Keyboard_Info.Mac_Win_Mode;
                return;

            case STUDIO_VAL_RGB_IDLE_MIN: {
                uint8_t mins = value_data[0];
                if (mins > 60) {
                    mins = 60;
                }
                g_studio_cfg.rgb_idle_min = mins;
                studio_wake_rgb_if_sleeping();
                studio_flash_save();
                value_data[0] = g_studio_cfg.rgb_idle_min;
                return;
            }

            case STUDIO_VAL_SET_ART_CHUNK: {
                uint8_t start = value_data[0];
                uint8_t count = value_data[1];
                if (start >= STUDIO_ART_LEDS || count == 0 || count > 8 || (start + count) > STUDIO_ART_LEDS) {
                    data[0] = id_unhandled;
                    return;
                }
                for (uint8_t i = 0; i < count; i++) {
                    g_studio_stage_art[start + i][0] = value_data[2 + i * 3];
                    g_studio_stage_art[start + i][1] = value_data[2 + i * 3 + 1];
                    g_studio_stage_art[start + i][2] = value_data[2 + i * 3 + 2];
                }
                return;
            }

            case STUDIO_VAL_ART_COMMIT: {
                uint8_t action = value_data[0];
                studio_wake_rgb_if_sleeping();
                if (action == 1) {
                    memcpy(g_studio_cfg.art, g_studio_stage_art, sizeof(g_studio_cfg.art));
                    g_studio_cfg.flags |= STUDIO_FLAG_ART_ENABLED;
                    studio_flash_save();
                    g_signalrgb_stream_active = false;
                    rgb_matrix_enable_noeeprom();
                    rgb_matrix_mode_noeeprom(RGB_MATRIX_SIGNALRGB);
                } else if (action == 2) {
                    g_studio_cfg.flags |= STUDIO_FLAG_ART_ENABLED;
                    studio_flash_save();
                    g_signalrgb_stream_active = false;
                    rgb_matrix_enable_noeeprom();
                    rgb_matrix_mode_noeeprom(RGB_MATRIX_SIGNALRGB);
                } else {
                    g_studio_cfg.flags &= (uint8_t)~STUDIO_FLAG_ART_ENABLED;
                    studio_flash_save();
                    g_signalrgb_stream_active = false;
                    rgb_matrix_reload_from_eeprom();
                }
                value_data[0] = g_studio_cfg.flags;
                return;
            }

            case STUDIO_VAL_LIVE_SYNC:
                studio_wake_rgb_if_sleeping();
                if (value_data[0]) {
                    g_signalrgb_stream_active = true;
                    rgb_matrix_enable_noeeprom();
                    rgb_matrix_mode_noeeprom(RGB_MATRIX_SIGNALRGB);
                } else {
                    g_signalrgb_stream_active = false;
                    if (g_studio_cfg.flags & STUDIO_FLAG_ART_ENABLED) {
                        rgb_matrix_enable_noeeprom();
                        rgb_matrix_mode_noeeprom(RGB_MATRIX_SIGNALRGB);
                    } else {
                        rgb_matrix_reload_from_eeprom();
                    }
                }
                return;

            case STUDIO_VAL_SNAP_TAP: {
                uint8_t next_axes = studio_get_snap_axes();
                if ((value_data[1] & STUDIO_SNAP_AXES_MASK) != 0) {
                    uint8_t req_axes = value_data[1] & STUDIO_SNAP_AXES_MASK;
                    if (req_axes != g_studio_cfg.reserved[3]) {
                        g_studio_cfg.reserved[3] = req_axes;
                        studio_flash_save();
                    }
                    next_axes = req_axes;
                }
                snap_tap_apply(value_data[0] != 0, next_axes);
                value_data[0] = g_snap_tap_enabled ? 1 : 0;
                value_data[1] = studio_get_snap_axes();
                return;
            }

            case STUDIO_VAL_SNAP_TAP_COLOR:
                g_studio_cfg.reserved[0] = value_data[0];
                g_studio_cfg.reserved[1] = value_data[1];
                g_studio_cfg.reserved[2] = value_data[2];
                g_studio_cfg.flags |= STUDIO_FLAG_SNAP_COLOR_SET;
                studio_flash_save();
                snap_refresh_logo_leds();
                return;

            case STUDIO_VAL_BOOTLOADER:
                if (value_data[0] == 0xA5 && value_data[1] == 0x5A && value_data[2] == 0xC1 && value_data[3] == 0xD0) {
                    value_data[4]        = 0xAA;
                    g_pending_bootloader = true;
                    g_bootloader_timer   = timer_read32();
                } else {
                    data[0] = id_unhandled;
                }
                return;

            default:
                data[0] = id_unhandled;
                return;
        }
    }

    data[0] = id_unhandled;
}

void via_custom_value_command(uint8_t *data, uint8_t length) {
    if (data[1] == QK61_STUDIO_CHANNEL) {
        qk61_studio_via_command(data, length);
        return;
    }

#if defined(RGB_MATRIX_ENABLE)
    if (data[1] == id_qmk_rgb_matrix_channel) {
        if (data[0] == id_custom_set_value && data[2] == id_qmk_rgb_matrix_effect && data[3] != RGB_MATRIX_SIGNALRGB) {
            g_signalrgb_stream_active = false;
            if (g_studio_cfg.flags & STUDIO_FLAG_ART_ENABLED) {
                g_studio_cfg.flags &= (uint8_t)~STUDIO_FLAG_ART_ENABLED;
                studio_flash_save();
            }
        }
        via_qmk_rgb_matrix_command(data, length);
        return;
    }
#endif

    via_custom_value_command_kb(data, length);
}

void keyboard_post_init_user(void) {
    studio_flash_load();
    if (!(g_studio_cfg.flags & STUDIO_FLAG_SNAP_KEY_BOUND)) {
        if (dynamic_keymap_get_keycode(2, 2, 10) == KC_P) {
            dynamic_keymap_set_keycode(2, 2, 10, ST_SNAP);
        }
        if (dynamic_keymap_get_keycode(3, 2, 10) == KC_P) {
            dynamic_keymap_set_keycode(3, 2, 10, ST_SNAP);
        }
        g_studio_cfg.flags |= STUDIO_FLAG_SNAP_KEY_BOUND;
        studio_flash_save();
    }
    if (g_studio_cfg.flags & STUDIO_FLAG_ART_ENABLED) {
        rgb_matrix_enable_noeeprom();
        rgb_matrix_mode_noeeprom(RGB_MATRIX_SIGNALRGB);
    }
}

bool process_record_user(uint16_t keycode, keyrecord_t *record) {
    if (keycode == ST_SNAP) {
        if (record->event.pressed) {
            snap_tap_apply(!g_snap_tap_enabled, studio_get_snap_axes());
        }
        return false;
    }

    for (uint8_t i = 0; i < 2; i++) {
        snap_axis_t *axis = &g_snap_axes[i];
        if (keycode != axis->key_neg && keycode != axis->key_pos) {
            continue;
        }

        bool    is_neg   = (keycode == axis->key_neg);
        uint8_t key      = is_neg ? axis->key_neg : axis->key_pos;
        uint8_t opposite = is_neg ? axis->key_pos : axis->key_neg;

        if (is_neg) {
            axis->neg_phys = record->event.pressed;
        } else {
            axis->pos_phys = record->event.pressed;
        }

        if (!axis->socd_active) {
            return true;
        }

        if (record->event.pressed) {
            if (axis->active_key == opposite) {
                unregister_code(opposite);
            }
            if (axis->active_key != key) {
                register_code(key);
                axis->active_key = key;
            }
        } else {
            bool opp_phys = is_neg ? axis->pos_phys : axis->neg_phys;
            if (axis->active_key == key) {
                unregister_code(key);
                if (opp_phys) {
                    register_code(opposite);
                    axis->active_key = opposite;
                } else {
                    axis->active_key = 0;
                }
            }
        }
        return false;
    }

    return true;
}

bool logo_led_override_user(uint8_t led_start, uint8_t led_count) {
    if (!g_snap_tap_enabled) {
        return false;
    }

    uint8_t r = 0, g = 0, b = 0;
    studio_get_snap_color(&r, &g, &b);

    uint8_t sr = scale8(r, RGB_MATRIX_MAXIMUM_BRIGHTNESS);
    uint8_t sg = scale8(g, RGB_MATRIX_MAXIMUM_BRIGHTNESS);
    uint8_t sb = scale8(b, RGB_MATRIX_MAXIMUM_BRIGHTNESS);

    for (uint8_t i = 0; i < led_count; i++) {
        rgb_matrix_driver_set_color(led_start + i, sr, sg, sb);
    }
    return true;
}

void housekeeping_task_user(void) {
    if (g_pending_bootloader && timer_elapsed32(g_bootloader_timer) >= 60) {
        g_pending_bootloader = false;
        bootloader_jump();
    }

    if (g_signalrgb_stream_active && rgb_matrix_get_mode() != RGB_MATRIX_SIGNALRGB) {
        g_signalrgb_stream_active = false;
    }

    if (g_studio_cfg.rgb_idle_min > 0 && !g_signalrgb_stream_active) {
        uint32_t timeout_ms = (uint32_t)g_studio_cfg.rgb_idle_min * 60000UL;
        if (last_input_activity_elapsed() >= timeout_ms) {
            if (!g_studio_idle_sleeping) {
                g_studio_idle_sleeping = true;
                g_idle_saved_rgb_on    = rgb_matrix_is_enabled();
                if (g_idle_saved_rgb_on) {
                    rgb_matrix_disable_noeeprom();
                }
            }
        } else {
            studio_wake_rgb_if_sleeping();
        }
    } else {
        studio_wake_rgb_if_sleeping();
    }
}

bool rgb_matrix_indicators_advanced_user(uint8_t led_min, uint8_t led_max) {
    if ((g_studio_cfg.flags & STUDIO_FLAG_ART_ENABLED) && !g_signalrgb_stream_active && !g_studio_idle_sleeping &&
        rgb_matrix_is_enabled() && rgb_matrix_get_mode() == RGB_MATRIX_SIGNALRGB) {
        for (uint8_t i = led_min; i < led_max; i++) {
            if (i < STUDIO_ART_LEDS) {
                rgb_matrix_set_color(
                    i,
                    scale8(g_studio_cfg.art[i][0], RGB_MATRIX_MAXIMUM_BRIGHTNESS),
                    scale8(g_studio_cfg.art[i][1], RGB_MATRIX_MAXIMUM_BRIGHTNESS),
                    scale8(g_studio_cfg.art[i][2], RGB_MATRIX_MAXIMUM_BRIGHTNESS));
            }
        }
    }
    return true;
}
