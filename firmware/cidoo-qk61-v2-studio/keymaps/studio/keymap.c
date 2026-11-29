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
    ST_TD0,
    ST_TD1,
    ST_TD2,
    ST_TD3,
    ST_TD4,
    ST_TD5,
    ST_TD6,
    ST_TD7,
};

_Static_assert(ST_SNAP == 0x7E40, "ST_SNAP must match VIA custom keycode 0x7E40");
_Static_assert(ST_TD0 == 0x7E41 && ST_TD7 == 0x7E48, "ST_TD0..ST_TD7 must occupy 0x7E41..0x7E48");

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
extern rgb_led_t     rgb_matrix_ws2812_array[RGB_MATRIX_LED_COUNT];
extern void          via_custom_value_command_kb(uint8_t *data, uint8_t length);
extern void          studio_debounce_set_config(uint8_t mode, uint8_t ms);

#define QK61_STUDIO_CHANNEL        4
#define STUDIO_FLASH_MAGIC         0x324B5153UL
#define STUDIO_FLASH_VERSION_V2    2
#define STUDIO_FLASH_VERSION_V3    3
#define STUDIO_FLASH_VERSION       4
#define STUDIO_FLASH_ADDR          (0x1C000UL - 2UL * 0x200UL) // 0x1BC00 (512B flash page below Keyboard_Info)
#define STUDIO_ART_LEDS            61
#define STUDIO_TD_SLOTS            8
#define STUDIO_COMBO_SLOTS         8
#define STUDIO_DEFAULT_TAPPING_MS  200
#define STUDIO_DEFAULT_COMBO_MS    45
#define STUDIO_DEBOUNCE_ASYM_EAGER 0
#define STUDIO_DEBOUNCE_SYM_DEFER  1
#define STUDIO_DEFAULT_DEB_MODE    STUDIO_DEBOUNCE_ASYM_EAGER
#define STUDIO_DEFAULT_DEB_MS      5
#define STUDIO_DEFAULT_FN_HINT     1
#define STUDIO_ECO_ACTION_DIM      0
#define STUDIO_ECO_ACTION_OFF      1
#define STUDIO_DEFAULT_ECO_THRESH  20
#define STUDIO_DEFAULT_ECO_ACTION  STUDIO_ECO_ACTION_DIM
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
    STUDIO_VAL_TIMING          = 0x0C,
    STUDIO_VAL_TD_SLOT         = 0x0D,
    STUDIO_VAL_COMBO_SLOT      = 0x0E,
    STUDIO_VAL_DEBOUNCE        = 0x0F,
    STUDIO_VAL_FN_HINT         = 0x10,
    STUDIO_VAL_BT_ECO          = 0x11,
    STUDIO_VAL_BOOTLOADER      = 0x7E,
};

typedef struct __attribute__((packed)) {
    uint16_t tap;
    uint16_t hold;
    uint16_t dbl;
    uint8_t  enabled;
    uint8_t  reserved;
} studio_td_slot_t;

typedef struct __attribute__((packed)) {
    uint16_t key_a;
    uint16_t key_b;
    uint16_t output;
    uint8_t  enabled;
    uint8_t  reserved;
} studio_combo_slot_t;

typedef struct __attribute__((aligned(4))) {
    uint32_t magic;
    uint8_t  version;
    uint8_t  flags;
    uint8_t  rgb_idle_min;
    uint8_t  checksum;
    uint8_t  art[STUDIO_ART_LEDS][3];
    uint8_t  reserved[5];
} studio_flash_v2_cfg_t;

typedef struct __attribute__((aligned(4))) {
    uint32_t            magic;
    uint8_t             version;
    uint8_t             flags;
    uint8_t             rgb_idle_min;
    uint8_t             checksum;
    uint8_t             art[STUDIO_ART_LEDS][3];
    uint8_t             reserved[5];
    uint16_t            tapping_term_ms;
    uint8_t             combo_term_ms;
    uint8_t             reserved_v3;
    studio_td_slot_t    td[STUDIO_TD_SLOTS];
    studio_combo_slot_t combos[STUDIO_COMBO_SLOTS];
} studio_flash_v3_cfg_t;

typedef struct __attribute__((aligned(4))) {
    uint32_t            magic;
    uint8_t             version;
    uint8_t             flags;
    uint8_t             rgb_idle_min;
    uint8_t             checksum;
    uint8_t             art[STUDIO_ART_LEDS][3];
    uint8_t             reserved[5];
    uint16_t            tapping_term_ms;
    uint8_t             combo_term_ms;
    uint8_t             reserved_v3;
    studio_td_slot_t    td[STUDIO_TD_SLOTS];
    studio_combo_slot_t combos[STUDIO_COMBO_SLOTS];
    uint8_t             debounce_mode;
    uint8_t             debounce_ms;
    uint8_t             fn_hint_enabled;
    uint8_t             bt_eco_threshold;
    uint8_t             bt_eco_action;
    uint8_t             reserved_v4[3];
} studio_flash_cfg_t;

_Static_assert(sizeof(studio_flash_v2_cfg_t) == 196, "v2 layout mismatch");
_Static_assert(sizeof(studio_flash_v3_cfg_t) == 328, "v3 layout mismatch");
_Static_assert(sizeof(studio_flash_cfg_t) == 336, "studio_flash_cfg_t must stay 336 bytes");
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
static bool               g_fn_hint_active       = false;
static bool               g_fn_hint_temp_rgb     = false;
static bool               g_bt_eco_active        = false;
static bool               g_pending_bootloader   = false;
static uint32_t           g_bootloader_timer     = 0;
static bool               g_snap_tap_enabled     = false;
static snap_axis_t        g_snap_axes[2]         = {
    {KC_A, KC_D, false, false, false, 0},
    {KC_W, KC_S, false, false, false, 0},
};

static uint8_t studio_calc_checksum_len(const void *buf, size_t len, size_t csum_offset) {
    const uint8_t *raw = (const uint8_t *)buf;
    uint8_t        sum = 0x5A;
    for (size_t i = 0; i < len; i++) {
        if (i == csum_offset) {
            continue;
        }
        sum = (uint8_t)(sum * 33U + raw[i]);
    }
    return sum;
}

static uint8_t studio_calc_checksum(const studio_flash_cfg_t *cfg) {
    return studio_calc_checksum_len(cfg, sizeof(studio_flash_cfg_t), offsetof(studio_flash_cfg_t, checksum));
}

static uint16_t studio_clamp_tapping_ms(uint16_t ms) {
    if (ms < 80U) return 80U;
    if (ms > 500U) return 500U;
    return ms;
}

static uint8_t studio_clamp_combo_ms(uint8_t ms) {
    if (ms < 20U) return 20U;
    if (ms > 120U) return 120U;
    return ms;
}

static uint8_t studio_clamp_debounce_ms(uint8_t ms) {
    if (ms < 1U) return 1U;
    if (ms > 25U) return 25U;
    return ms;
}

static uint8_t studio_clamp_eco_threshold(uint8_t pct) {
    if (pct == 0U) return 0U;
    if (pct < 5U) return 5U;
    if (pct > 50U) return 50U;
    return pct;
}

static void studio_apply_v4_defaults(void) {
    g_studio_cfg.debounce_mode    = STUDIO_DEFAULT_DEB_MODE;
    g_studio_cfg.debounce_ms      = STUDIO_DEFAULT_DEB_MS;
    g_studio_cfg.fn_hint_enabled  = STUDIO_DEFAULT_FN_HINT;
    g_studio_cfg.bt_eco_threshold = STUDIO_DEFAULT_ECO_THRESH;
    g_studio_cfg.bt_eco_action    = STUDIO_DEFAULT_ECO_ACTION;
    memset(g_studio_cfg.reserved_v4, 0, sizeof(g_studio_cfg.reserved_v4));
}

static void studio_apply_debounce_cfg(void) {
    studio_debounce_set_config(g_studio_cfg.debounce_mode, g_studio_cfg.debounce_ms);
}

static void studio_flash_load(void) {
    const studio_flash_cfg_t *flash_ptr = (const studio_flash_cfg_t *)(STUDIO_FLASH_ADDR - STUDIO_REMAP_OFFSET);
    memcpy(&g_studio_cfg, flash_ptr, sizeof(g_studio_cfg));

    if (g_studio_cfg.magic == STUDIO_FLASH_MAGIC && g_studio_cfg.version == STUDIO_FLASH_VERSION &&
        g_studio_cfg.checksum == studio_calc_checksum(&g_studio_cfg)) {
        if (g_studio_cfg.rgb_idle_min > 60) {
            g_studio_cfg.rgb_idle_min = 60;
        }
        g_studio_cfg.tapping_term_ms =
            g_studio_cfg.tapping_term_ms ? studio_clamp_tapping_ms(g_studio_cfg.tapping_term_ms) : STUDIO_DEFAULT_TAPPING_MS;
        g_studio_cfg.combo_term_ms =
            g_studio_cfg.combo_term_ms ? studio_clamp_combo_ms(g_studio_cfg.combo_term_ms) : STUDIO_DEFAULT_COMBO_MS;
        g_studio_cfg.debounce_mode = g_studio_cfg.debounce_mode ? STUDIO_DEBOUNCE_SYM_DEFER : STUDIO_DEBOUNCE_ASYM_EAGER;
        g_studio_cfg.debounce_ms =
            g_studio_cfg.debounce_ms ? studio_clamp_debounce_ms(g_studio_cfg.debounce_ms) : STUDIO_DEFAULT_DEB_MS;
        g_studio_cfg.fn_hint_enabled  = g_studio_cfg.fn_hint_enabled ? 1 : 0;
        g_studio_cfg.bt_eco_threshold = studio_clamp_eco_threshold(g_studio_cfg.bt_eco_threshold);
        g_studio_cfg.bt_eco_action    = g_studio_cfg.bt_eco_action ? STUDIO_ECO_ACTION_OFF : STUDIO_ECO_ACTION_DIM;
        memcpy(g_studio_stage_art, g_studio_cfg.art, sizeof(g_studio_stage_art));
        studio_apply_debounce_cfg();
        return;
    }

    const studio_flash_v3_cfg_t *v3_ptr = (const studio_flash_v3_cfg_t *)(STUDIO_FLASH_ADDR - STUDIO_REMAP_OFFSET);
    if (v3_ptr->magic == STUDIO_FLASH_MAGIC && v3_ptr->version == STUDIO_FLASH_VERSION_V3 &&
        v3_ptr->checksum == studio_calc_checksum_len(v3_ptr, sizeof(studio_flash_v3_cfg_t), offsetof(studio_flash_v3_cfg_t, checksum))) {
        studio_flash_v3_cfg_t v3_copy;
        memcpy(&v3_copy, v3_ptr, sizeof(v3_copy));
        memset(&g_studio_cfg, 0, sizeof(g_studio_cfg));
        memcpy(&g_studio_cfg, &v3_copy, sizeof(v3_copy));
        g_studio_cfg.version      = STUDIO_FLASH_VERSION;
        g_studio_cfg.rgb_idle_min = v3_copy.rgb_idle_min > 60 ? 60 : v3_copy.rgb_idle_min;
        g_studio_cfg.tapping_term_ms =
            v3_copy.tapping_term_ms ? studio_clamp_tapping_ms(v3_copy.tapping_term_ms) : STUDIO_DEFAULT_TAPPING_MS;
        g_studio_cfg.combo_term_ms =
            v3_copy.combo_term_ms ? studio_clamp_combo_ms(v3_copy.combo_term_ms) : STUDIO_DEFAULT_COMBO_MS;
        studio_apply_v4_defaults();
        g_studio_cfg.checksum = studio_calc_checksum(&g_studio_cfg);
        memcpy(g_studio_stage_art, g_studio_cfg.art, sizeof(g_studio_stage_art));
        studio_apply_debounce_cfg();
        return;
    }

    const studio_flash_v2_cfg_t *v2_ptr = (const studio_flash_v2_cfg_t *)(STUDIO_FLASH_ADDR - STUDIO_REMAP_OFFSET);
    if (v2_ptr->magic == STUDIO_FLASH_MAGIC && v2_ptr->version == STUDIO_FLASH_VERSION_V2 &&
        v2_ptr->checksum == studio_calc_checksum_len(v2_ptr, sizeof(studio_flash_v2_cfg_t), offsetof(studio_flash_v2_cfg_t, checksum))) {
        studio_flash_v2_cfg_t v2_copy;
        memcpy(&v2_copy, v2_ptr, sizeof(v2_copy));
        memset(&g_studio_cfg, 0, sizeof(g_studio_cfg));
        g_studio_cfg.magic        = STUDIO_FLASH_MAGIC;
        g_studio_cfg.version      = STUDIO_FLASH_VERSION;
        g_studio_cfg.flags        = v2_copy.flags;
        g_studio_cfg.rgb_idle_min = v2_copy.rgb_idle_min > 60 ? 60 : v2_copy.rgb_idle_min;
        memcpy(g_studio_cfg.art, v2_copy.art, sizeof(g_studio_cfg.art));
        memcpy(g_studio_cfg.reserved, v2_copy.reserved, sizeof(g_studio_cfg.reserved));
        g_studio_cfg.tapping_term_ms = STUDIO_DEFAULT_TAPPING_MS;
        g_studio_cfg.combo_term_ms   = STUDIO_DEFAULT_COMBO_MS;
        studio_apply_v4_defaults();
        g_studio_cfg.checksum        = studio_calc_checksum(&g_studio_cfg);
        memcpy(g_studio_stage_art, g_studio_cfg.art, sizeof(g_studio_stage_art));
        studio_apply_debounce_cfg();
        return;
    }

    memset(&g_studio_cfg, 0, sizeof(g_studio_cfg));
    g_studio_cfg.magic           = STUDIO_FLASH_MAGIC;
    g_studio_cfg.version         = STUDIO_FLASH_VERSION;
    g_studio_cfg.tapping_term_ms = STUDIO_DEFAULT_TAPPING_MS;
    g_studio_cfg.combo_term_ms   = STUDIO_DEFAULT_COMBO_MS;
    studio_apply_v4_defaults();
    g_studio_cfg.checksum        = studio_calc_checksum(&g_studio_cfg);
    memset(g_studio_stage_art, 0, sizeof(g_studio_stage_art));
    studio_apply_debounce_cfg();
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

static void studio_get_snap_logo_rgb(uint8_t *sr, uint8_t *sg, uint8_t *sb) {
    uint8_t r = 0, g = 0, b = 0;
    studio_get_snap_color(&r, &g, &b);
    *sr = scale8(r, RGB_MATRIX_MAXIMUM_BRIGHTNESS);
    *sg = scale8(g, RGB_MATRIX_MAXIMUM_BRIGHTNESS);
    *sb = scale8(b, RGB_MATRIX_MAXIMUM_BRIGHTNESS);
}

static void snap_refresh_logo_leds(void) {
#if LOGO_LED_ENABLE
    Logo_Led_Update();
    if (!rgb_matrix_is_enabled() && !rgb_matrix_get_suspend_state()) {
        rgb_matrix_update_pwm_buffers();
    }
#endif
}

static bool studio_is_on_battery(void) {
    return (Keyboard_Info.Key_Mode != QMK_USB_MODE) && (es_stdby_pin_state == 0);
}

static void studio_update_bt_eco_state(bool force_recheck) {
    if (!studio_is_on_battery() || g_studio_cfg.bt_eco_threshold == 0) {
        g_bt_eco_active = false;
        return;
    }

    uint8_t exit_thresh = g_studio_cfg.bt_eco_threshold;
    if (!force_recheck && g_bt_eco_active) {
        exit_thresh = (uint8_t)(g_studio_cfg.bt_eco_threshold <= 95U ? g_studio_cfg.bt_eco_threshold + 5U : 100U);
    }
    g_bt_eco_active = (Keyboard_Info.Batt_Number < exit_thresh);
}

static uint8_t studio_get_fn_hint_layer(void) {
    if (!g_studio_cfg.fn_hint_enabled) {
        return 0;
    }
    if (layer_state_is(_MAC_ADJUST)) {
        return _MAC_ADJUST;
    }
    if (layer_state_is(_WIN_ADJUST)) {
        return _WIN_ADJUST;
    }
    return 0;
}

static void studio_update_fn_hint_state(void) {
    uint8_t hint_layer = studio_get_fn_hint_layer();
    bool    want_hint  = (hint_layer != 0) && !g_signalrgb_stream_active;

    if (want_hint) {
        g_fn_hint_active = true;
        if (!rgb_matrix_is_enabled()) {
            g_fn_hint_temp_rgb = true;
            rgb_matrix_enable_noeeprom();
        }
    } else {
        g_fn_hint_active = false;
        if (g_fn_hint_temp_rgb) {
            g_fn_hint_temp_rgb = false;
            rgb_matrix_disable_noeeprom();
            for (uint8_t i = 0; i < STUDIO_ART_LEDS; i++) {
                rgb_matrix_set_color(i, 0, 0, 0);
            }
            snap_refresh_logo_leds();
            rgb_matrix_update_pwm_buffers();
        }
    }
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

static uint8_t studio_td_active_mask(void) {
    uint8_t mask = 0;
    for (uint8_t i = 0; i < STUDIO_TD_SLOTS; i++) {
        if (g_studio_cfg.td[i].enabled) {
            mask |= (uint8_t)(1U << i);
        }
    }
    return mask;
}

static uint8_t studio_combo_active_mask(void) {
    uint8_t mask = 0;
    for (uint8_t i = 0; i < STUDIO_COMBO_SLOTS; i++) {
        if (g_studio_cfg.combos[i].enabled && g_studio_cfg.combos[i].key_a && g_studio_cfg.combos[i].key_b && g_studio_cfg.combos[i].output) {
            mask |= (uint8_t)(1U << i);
        }
    }
    return mask;
}

static void studio_exec_action(uint16_t kc, bool press) {
    if (kc == KC_NO || kc == KC_TRNS) {
        return;
    }
    if (kc == ST_SNAP) {
        if (press) {
            snap_tap_apply(!g_snap_tap_enabled, studio_get_snap_axes());
        }
        return;
    }
    if (kc >= QK_MACRO && kc <= QK_MACRO_MAX) {
        if (press) {
            dynamic_keymap_macro_send((uint8_t)(kc - QK_MACRO));
        }
        return;
    }
    if (kc >= QK_TO && kc <= QK_TO_MAX) {
        if (press) {
            layer_move(QK_TO_GET_LAYER(kc));
        }
        return;
    }
    if (kc >= QK_MOMENTARY && kc <= QK_MOMENTARY_MAX) {
        uint8_t layer = QK_MOMENTARY_GET_LAYER(kc);
        if (press) {
            layer_on(layer);
        } else {
            layer_off(layer);
        }
        return;
    }
    if (kc >= QK_TOGGLE_LAYER && kc <= QK_TOGGLE_LAYER_MAX) {
        if (press) {
            layer_invert(QK_TOGGLE_LAYER_GET_LAYER(kc));
        }
        return;
    }
    if (press) {
        register_code16(kc);
    } else {
        unregister_code16(kc);
    }
}

typedef struct {
    int8_t   slot;
    uint8_t  count;
    bool     down;
    uint32_t timer;
    uint16_t held_kc;
} studio_td_state_t;

static studio_td_state_t g_td_state = {-1, 0, false, 0, 0};

static void studio_td_flush(void) {
    if (g_td_state.slot < 0 || g_td_state.slot >= STUDIO_TD_SLOTS) {
        return;
    }
    const studio_td_slot_t *cfg = &g_studio_cfg.td[g_td_state.slot];
    if (g_td_state.down) {
        uint16_t kc = (cfg->hold && cfg->hold != KC_NO) ? cfg->hold : cfg->tap;
        if (kc && kc != KC_NO) {
            studio_exec_action(kc, true);
            g_td_state.held_kc = kc;
        }
    } else {
        if (cfg->tap && cfg->tap != KC_NO) {
            studio_exec_action(cfg->tap, true);
            studio_exec_action(cfg->tap, false);
        }
        g_td_state.slot  = -1;
        g_td_state.count = 0;
    }
}

static bool studio_td_process_record(uint16_t keycode, bool pressed) {
    if (keycode < ST_TD0 || keycode > ST_TD7) {
        if (pressed && g_td_state.slot >= 0 && !g_td_state.held_kc) {
            studio_td_flush();
        }
        return false;
    }

    uint8_t slot = (uint8_t)(keycode - ST_TD0);
    const studio_td_slot_t *cfg = &g_studio_cfg.td[slot];
    if (!cfg->enabled) {
        if (cfg->tap && cfg->tap != KC_NO) {
            studio_exec_action(cfg->tap, pressed);
        }
        return true;
    }

    if (pressed) {
        if (g_td_state.slot == (int8_t)slot && !g_td_state.down && g_td_state.count == 1) {
            // Second tap within tapping term
            uint16_t dbl = (cfg->dbl && cfg->dbl != KC_NO) ? cfg->dbl : cfg->tap;
            if (dbl && dbl != KC_NO) {
                studio_exec_action(dbl, true);
                g_td_state.held_kc = dbl;
            }
            g_td_state.count = 2;
            g_td_state.down  = true;
            return true;
        }

        if (g_td_state.slot >= 0) {
            if (g_td_state.held_kc) {
                studio_exec_action(g_td_state.held_kc, false);
                g_td_state.held_kc = 0;
            } else {
                studio_td_flush();
            }
        }

        g_td_state.slot    = (int8_t)slot;
        g_td_state.count   = 1;
        g_td_state.down    = true;
        g_td_state.timer   = timer_read32();
        g_td_state.held_kc = 0;
        return true;
    } else {
        if (g_td_state.slot != (int8_t)slot) {
            return true;
        }
        g_td_state.down = false;
        if (g_td_state.held_kc) {
            studio_exec_action(g_td_state.held_kc, false);
            g_td_state.held_kc = 0;
            g_td_state.slot    = -1;
            g_td_state.count   = 0;
            return true;
        }
        if (g_td_state.count == 1 && (!cfg->dbl || cfg->dbl == KC_NO)) {
            if (cfg->tap && cfg->tap != KC_NO) {
                studio_exec_action(cfg->tap, true);
                studio_exec_action(cfg->tap, false);
            }
            g_td_state.slot  = -1;
            g_td_state.count = 0;
        }
        return true;
    }
}

typedef struct {
    bool     active;
    uint16_t keycode;
    uint32_t pressed_at;
} combo_pending_t;

typedef struct {
    bool     active;
    uint16_t key_a;
    uint16_t key_b;
    uint16_t output;
    bool     a_down;
    bool     b_down;
} combo_held_t;

static combo_pending_t g_combo_pending = {false, 0, 0};
static combo_held_t    g_combo_held[STUDIO_COMBO_SLOTS];
static uint16_t        g_combo_flushed[4];

static bool studio_key_uses_combo(uint16_t kc) {
    if (!kc || kc == KC_NO || kc == KC_TRNS) {
        return false;
    }
    for (uint8_t i = 0; i < STUDIO_COMBO_SLOTS; i++) {
        const studio_combo_slot_t *c = &g_studio_cfg.combos[i];
        if (c->enabled && c->output && (c->key_a == kc || c->key_b == kc)) {
            return true;
        }
    }
    return false;
}

static void studio_combo_flush_add(uint16_t kc) {
    for (uint8_t i = 0; i < 4; i++) {
        if (g_combo_flushed[i] == 0) {
            g_combo_flushed[i] = kc;
            return;
        }
    }
}

static bool studio_combo_flush_take(uint16_t kc) {
    for (uint8_t i = 0; i < 4; i++) {
        if (g_combo_flushed[i] == kc) {
            g_combo_flushed[i] = 0;
            return true;
        }
    }
    return false;
}

static void studio_combo_flush_pending(void) {
    if (!g_combo_pending.active) {
        return;
    }
    uint16_t kc            = g_combo_pending.keycode;
    g_combo_pending.active = false;
    g_combo_pending.keycode = 0;
    studio_exec_action(kc, true);
    studio_combo_flush_add(kc);
}

static bool studio_combo_process_record(uint16_t keycode, bool pressed) {
    if (pressed) {
        if (g_combo_pending.active) {
            uint16_t first = g_combo_pending.keycode;
            if (first != keycode) {
                for (uint8_t i = 0; i < STUDIO_COMBO_SLOTS; i++) {
                    const studio_combo_slot_t *c = &g_studio_cfg.combos[i];
                    if (c->enabled && c->output &&
                        ((c->key_a == first && c->key_b == keycode) || (c->key_a == keycode && c->key_b == first))) {
                        g_combo_pending.active  = false;
                        g_combo_pending.keycode = 0;
                        for (uint8_t h = 0; h < STUDIO_COMBO_SLOTS; h++) {
                            if (!g_combo_held[h].active) {
                                g_combo_held[h].active = true;
                                g_combo_held[h].key_a  = first;
                                g_combo_held[h].key_b  = keycode;
                                g_combo_held[h].output = c->output;
                                g_combo_held[h].a_down = true;
                                g_combo_held[h].b_down = true;
                                break;
                            }
                        }
                        studio_exec_action(c->output, true);
                        return true;
                    }
                }
            }
            studio_combo_flush_pending();
        }

        if (studio_key_uses_combo(keycode)) {
            g_combo_pending.active     = true;
            g_combo_pending.keycode    = keycode;
            g_combo_pending.pressed_at = timer_read32();
            return true;
        }
        return false;
    } else {
        if (g_combo_pending.active && g_combo_pending.keycode == keycode) {
            g_combo_pending.active  = false;
            g_combo_pending.keycode = 0;
            studio_exec_action(keycode, true);
            studio_exec_action(keycode, false);
            return true;
        }
        for (uint8_t h = 0; h < STUDIO_COMBO_SLOTS; h++) {
            if (!g_combo_held[h].active) {
                continue;
            }
            if (g_combo_held[h].key_a == keycode && g_combo_held[h].a_down) {
                g_combo_held[h].a_down = false;
                if (g_combo_held[h].output) {
                    studio_exec_action(g_combo_held[h].output, false);
                    g_combo_held[h].output = 0;
                }
                if (!g_combo_held[h].b_down) {
                    g_combo_held[h].active = false;
                }
                return true;
            }
            if (g_combo_held[h].key_b == keycode && g_combo_held[h].b_down) {
                g_combo_held[h].b_down = false;
                if (g_combo_held[h].output) {
                    studio_exec_action(g_combo_held[h].output, false);
                    g_combo_held[h].output = 0;
                }
                if (!g_combo_held[h].a_down) {
                    g_combo_held[h].active = false;
                }
                return true;
            }
        }
        if (studio_combo_flush_take(keycode)) {
            studio_exec_action(keycode, false);
            return true;
        }
        return false;
    }
}

uint16_t get_tapping_term(uint16_t keycode, keyrecord_t *record) {
    (void)keycode;
    (void)record;
    return g_studio_cfg.tapping_term_ms ? g_studio_cfg.tapping_term_ms : STUDIO_DEFAULT_TAPPING_MS;
}

static void studio_fill_telemetry(uint8_t *out) {
    uint8_t snap_r = 0;
    uint8_t snap_g = 0;
    uint8_t snap_b = 0;
    studio_get_snap_color(&snap_r, &snap_g, &snap_b);
    uint16_t tap_ms = g_studio_cfg.tapping_term_ms ? g_studio_cfg.tapping_term_ms : STUDIO_DEFAULT_TAPPING_MS;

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
    out[22] = 3; // v4 feature capability (Snap Tap + Timing + TD + Combos + Debounce + Fn Hint + BT Eco)
    out[23] = (uint8_t)(tap_ms >> 8);
    out[24] = (uint8_t)(tap_ms & 0xFFU);
    out[25] = g_studio_cfg.combo_term_ms ? g_studio_cfg.combo_term_ms : STUDIO_DEFAULT_COMBO_MS;
    out[26] = studio_td_active_mask();
    out[27] = studio_combo_active_mask();
    out[28] = (g_studio_cfg.fn_hint_enabled ? (1U << 0) : 0U) |
              (g_bt_eco_active ? (1U << 1) : 0U) |
              (g_fn_hint_active ? (1U << 2) : 0U) |
              (g_studio_cfg.debounce_mode ? (1U << 3) : 0U);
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
            case STUDIO_VAL_TIMING: {
                uint16_t tap_ms = g_studio_cfg.tapping_term_ms ? g_studio_cfg.tapping_term_ms : STUDIO_DEFAULT_TAPPING_MS;
                value_data[0]   = (uint8_t)(tap_ms >> 8);
                value_data[1]   = (uint8_t)(tap_ms & 0xFFU);
                value_data[2]   = g_studio_cfg.combo_term_ms ? g_studio_cfg.combo_term_ms : STUDIO_DEFAULT_COMBO_MS;
                return;
            }
            case STUDIO_VAL_TD_SLOT: {
                uint8_t slot = value_data[0];
                if (slot >= STUDIO_TD_SLOTS) {
                    data[0] = id_unhandled;
                    return;
                }
                const studio_td_slot_t *td = &g_studio_cfg.td[slot];
                value_data[1]              = td->enabled ? 1 : 0;
                value_data[2]              = (uint8_t)(td->tap >> 8);
                value_data[3]              = (uint8_t)(td->tap & 0xFFU);
                value_data[4]              = (uint8_t)(td->hold >> 8);
                value_data[5]              = (uint8_t)(td->hold & 0xFFU);
                value_data[6]              = (uint8_t)(td->dbl >> 8);
                value_data[7]              = (uint8_t)(td->dbl & 0xFFU);
                return;
            }
            case STUDIO_VAL_COMBO_SLOT: {
                uint8_t slot = value_data[0];
                if (slot >= STUDIO_COMBO_SLOTS) {
                    data[0] = id_unhandled;
                    return;
                }
                const studio_combo_slot_t *c = &g_studio_cfg.combos[slot];
                value_data[1]                = c->enabled ? 1 : 0;
                value_data[2]                = (uint8_t)(c->key_a >> 8);
                value_data[3]                = (uint8_t)(c->key_a & 0xFFU);
                value_data[4]                = (uint8_t)(c->key_b >> 8);
                value_data[5]                = (uint8_t)(c->key_b & 0xFFU);
                value_data[6]                = (uint8_t)(c->output >> 8);
                value_data[7]                = (uint8_t)(c->output & 0xFFU);
                return;
            }
            case STUDIO_VAL_DEBOUNCE:
                value_data[0] = g_studio_cfg.debounce_mode ? STUDIO_DEBOUNCE_SYM_DEFER : STUDIO_DEBOUNCE_ASYM_EAGER;
                value_data[1] = g_studio_cfg.debounce_ms ? g_studio_cfg.debounce_ms : STUDIO_DEFAULT_DEB_MS;
                return;
            case STUDIO_VAL_FN_HINT:
                value_data[0] = g_studio_cfg.fn_hint_enabled ? 1 : 0;
                value_data[1] = g_fn_hint_active ? 1 : 0;
                return;
            case STUDIO_VAL_BT_ECO:
                value_data[0] = g_studio_cfg.bt_eco_threshold;
                value_data[1] = g_studio_cfg.bt_eco_action ? STUDIO_ECO_ACTION_OFF : STUDIO_ECO_ACTION_DIM;
                value_data[2] = g_bt_eco_active ? 1 : 0;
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

            case STUDIO_VAL_TIMING: {
                uint16_t tap_ms              = ((uint16_t)value_data[0] << 8) | (uint16_t)value_data[1];
                g_studio_cfg.tapping_term_ms = studio_clamp_tapping_ms(tap_ms ? tap_ms : STUDIO_DEFAULT_TAPPING_MS);
                if (value_data[2] > 0) {
                    g_studio_cfg.combo_term_ms = studio_clamp_combo_ms(value_data[2]);
                }
                studio_flash_save();
                value_data[0] = (uint8_t)(g_studio_cfg.tapping_term_ms >> 8);
                value_data[1] = (uint8_t)(g_studio_cfg.tapping_term_ms & 0xFFU);
                value_data[2] = g_studio_cfg.combo_term_ms;
                return;
            }

            case STUDIO_VAL_TD_SLOT: {
                uint8_t slot = value_data[0];
                if (slot >= STUDIO_TD_SLOTS) {
                    data[0] = id_unhandled;
                    return;
                }
                studio_td_slot_t *td = &g_studio_cfg.td[slot];
                td->enabled          = value_data[1] ? 1 : 0;
                td->tap              = ((uint16_t)value_data[2] << 8) | (uint16_t)value_data[3];
                td->hold             = ((uint16_t)value_data[4] << 8) | (uint16_t)value_data[5];
                td->dbl              = ((uint16_t)value_data[6] << 8) | (uint16_t)value_data[7];
                td->reserved         = 0;
                studio_flash_save();
                return;
            }

            case STUDIO_VAL_COMBO_SLOT: {
                uint8_t slot = value_data[0];
                if (slot >= STUDIO_COMBO_SLOTS) {
                    data[0] = id_unhandled;
                    return;
                }
                studio_combo_slot_t *c = &g_studio_cfg.combos[slot];
                c->enabled             = value_data[1] ? 1 : 0;
                c->key_a               = ((uint16_t)value_data[2] << 8) | (uint16_t)value_data[3];
                c->key_b               = ((uint16_t)value_data[4] << 8) | (uint16_t)value_data[5];
                c->output              = ((uint16_t)value_data[6] << 8) | (uint16_t)value_data[7];
                c->reserved            = 0;
                studio_flash_save();
                return;
            }

            case STUDIO_VAL_DEBOUNCE: {
                uint8_t mode               = value_data[0] ? STUDIO_DEBOUNCE_SYM_DEFER : STUDIO_DEBOUNCE_ASYM_EAGER;
                uint8_t ms                 = studio_clamp_debounce_ms(value_data[1] ? value_data[1] : STUDIO_DEFAULT_DEB_MS);
                g_studio_cfg.debounce_mode = mode;
                g_studio_cfg.debounce_ms   = ms;
                studio_apply_debounce_cfg();
                studio_flash_save();
                value_data[0] = g_studio_cfg.debounce_mode;
                value_data[1] = g_studio_cfg.debounce_ms;
                return;
            }

            case STUDIO_VAL_FN_HINT: {
                g_studio_cfg.fn_hint_enabled = value_data[0] ? 1 : 0;
                studio_update_fn_hint_state();
                studio_flash_save();
                value_data[0] = g_studio_cfg.fn_hint_enabled;
                value_data[1] = g_fn_hint_active ? 1 : 0;
                return;
            }

            case STUDIO_VAL_BT_ECO: {
                g_studio_cfg.bt_eco_threshold = studio_clamp_eco_threshold(value_data[0]);
                g_studio_cfg.bt_eco_action    = value_data[1] ? STUDIO_ECO_ACTION_OFF : STUDIO_ECO_ACTION_DIM;
                studio_update_bt_eco_state(true);
                studio_flash_save();
                value_data[0] = g_studio_cfg.bt_eco_threshold;
                value_data[1] = g_studio_cfg.bt_eco_action;
                value_data[2] = g_bt_eco_active ? 1 : 0;
                return;
            }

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
    if (record->event.pressed && (keycode == RM_TOGG || keycode == RGB_RTOG) && g_fn_hint_temp_rgb) {
        g_fn_hint_temp_rgb = false;
        rgb_matrix_disable_noeeprom();
    }

    if (studio_combo_process_record(keycode, record->event.pressed)) {
        return false;
    }

    if (studio_td_process_record(keycode, record->event.pressed)) {
        return false;
    }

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

    uint8_t sr = 0, sg = 0, sb = 0;
    studio_get_snap_logo_rgb(&sr, &sg, &sb);

    for (uint8_t i = 0; i < led_count; i++) {
        rgb_matrix_driver_set_color(led_start + i, sr, sg, sb);
    }
    return true;
}

static uint8_t studio_dim_channel(uint8_t v) {
    if (v == 0) {
        return 0;
    }
    uint8_t scaled = scale8(v, 64);
    return scaled ? scaled : 1;
}

static bool studio_is_fn_f_key(uint16_t kc) {
    return (kc >= KC_F1 && kc <= KC_F12) || (kc >= KC_F13 && kc <= KC_F24) ||
           kc == KC_BRID || kc == KC_BRIU || kc == KC_MCTL || kc == KC_LPAD ||
           kc == KC_MUTE || kc == KC_VOLU || kc == KC_VOLD ||
           kc == KC_MNXT || kc == KC_MPRV || kc == KC_MSTP || kc == KC_MPLY;
}

static bool studio_is_fn_wireless_key(uint16_t kc, bool *is_active_channel) {
    if (kc == MD_BLE1) {
        *is_active_channel = (Keyboard_Info.Key_Mode == QMK_BLE_MODE && Keyboard_Info.Ble_Channel == QMK_BLE_CHANNEL_1);
        return true;
    }
    if (kc == MD_BLE2) {
        *is_active_channel = (Keyboard_Info.Key_Mode == QMK_BLE_MODE && Keyboard_Info.Ble_Channel == QMK_BLE_CHANNEL_2);
        return true;
    }
    if (kc == MD_BLE3) {
        *is_active_channel = (Keyboard_Info.Key_Mode == QMK_BLE_MODE && Keyboard_Info.Ble_Channel == QMK_BLE_CHANNEL_3);
        return true;
    }
    if (kc == MD_24G) {
        *is_active_channel = (Keyboard_Info.Key_Mode == QMK_2P4G_MODE);
        return true;
    }
    if (kc == MD_USB) {
        *is_active_channel = (Keyboard_Info.Key_Mode == QMK_USB_MODE);
        return true;
    }
    return false;
}

static bool studio_is_fn_nav_key(uint16_t kc) {
    switch (kc) {
        case KC_UP:
        case KC_DOWN:
        case KC_LEFT:
        case KC_RGHT:
        case KC_HOME:
        case KC_END:
        case KC_PGUP:
        case KC_PGDN:
        case KC_INS:
        case KC_DEL:
        case KC_PSCR:
        case KC_SCRL:
        case KC_PAUS:
            return true;
        default:
            return false;
    }
}

static void studio_render_fn_hint(uint8_t hint_layer, uint8_t led_min, uint8_t led_max) {
    const uint8_t base_layer = (hint_layer == _MAC_ADJUST) ? _MAC : _WIN;
    const uint8_t hint_cap   = (RGB_MATRIX_MAXIMUM_BRIGHTNESS < 185) ? RGB_MATRIX_MAXIMUM_BRIGHTNESS : 185;

    for (uint8_t row = 0; row < MATRIX_ROWS; row++) {
        for (uint8_t col = 0; col < MATRIX_COLS; col++) {
            uint8_t led = g_led_config.matrix_co[row][col];
            if (led == NO_LED || led >= STUDIO_ART_LEDS || led < led_min || led >= led_max) {
                continue;
            }

            keypos_t pos     = {.col = col, .row = row};
            uint16_t kc      = keymap_key_to_keycode(hint_layer, pos);
            uint16_t base_kc = keymap_key_to_keycode(base_layer, pos);

            if (kc == KC_TRNS || kc == KC_NO || kc == base_kc) {
                rgb_matrix_set_color(led, 0, 0, 0);
                continue;
            }

            uint8_t r = 130, g = 145, b = 225;
            uint8_t scale = hint_cap;
            bool    active_wireless = false;

            if (kc == ST_SNAP) {
                if (g_snap_tap_enabled) {
                    studio_get_snap_color(&r, &g, &b);
                    scale = RGB_MATRIX_MAXIMUM_BRIGHTNESS;
                } else {
                    r = 120;
                    g = 24;
                    b = 18;
                }
            } else if (studio_is_fn_wireless_key(kc, &active_wireless)) {
                if (active_wireless) {
                    r = 95;
                    g = 215;
                    b = 255;
                } else {
                    r = 26;
                    g = 108;
                    b = 255;
                }
            } else if (studio_is_fn_f_key(kc)) {
                r = 175;
                g = 212;
                b = 255;
            } else if (studio_is_fn_nav_key(kc)) {
                r = 75;
                g = 205;
                b = 165;
            } else if (kc == EE_CLR) {
                r = 225;
                g = 90;
                b = 45;
            } else if (kc == QK_BAT) {
                r = 60;
                g = 205;
                b = 120;
            }

            rgb_matrix_set_color(led, scale8(r, scale), scale8(g, scale), scale8(b, scale));
        }
    }

#if LOGO_LED_ENABLE
    if (led_max >= RGB_MATRIX_LED_COUNT) {
        Logo_Led_Update();
    }
#endif
}

void housekeeping_task_user(void) {
    if (g_pending_bootloader && timer_elapsed32(g_bootloader_timer) >= 60) {
        g_pending_bootloader = false;
        bootloader_jump();
    }

    if (g_combo_pending.active) {
        uint8_t combo_ms = g_studio_cfg.combo_term_ms ? g_studio_cfg.combo_term_ms : STUDIO_DEFAULT_COMBO_MS;
        if (timer_elapsed32(g_combo_pending.pressed_at) >= combo_ms) {
            studio_combo_flush_pending();
        }
    }

    if (g_td_state.slot >= 0 && !g_td_state.held_kc) {
        uint16_t tap_ms = g_studio_cfg.tapping_term_ms ? g_studio_cfg.tapping_term_ms : STUDIO_DEFAULT_TAPPING_MS;
        if (timer_elapsed32(g_td_state.timer) >= tap_ms) {
            studio_td_flush();
        }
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

    studio_update_bt_eco_state(false);
    studio_update_fn_hint_state();

#if LOGO_LED_ENABLE
    if (g_snap_tap_enabled && (!rgb_matrix_is_enabled() || g_bt_eco_active || g_fn_hint_active)) {
        uint8_t sr = 0, sg = 0, sb = 0;
        studio_get_snap_logo_rgb(&sr, &sg, &sb);
        if (rgb_matrix_ws2812_array[LED_LOGO_INDEX].r != sr ||
            rgb_matrix_ws2812_array[LED_LOGO_INDEX].g != sg ||
            rgb_matrix_ws2812_array[LED_LOGO_INDEX].b != sb) {
            snap_refresh_logo_leds();
        }
    }
#endif
}

bool rgb_matrix_indicators_advanced_user(uint8_t led_min, uint8_t led_max) {
    if (g_fn_hint_active && !g_signalrgb_stream_active) {
        uint8_t hint_layer = studio_get_fn_hint_layer();
        if (hint_layer != 0) {
            studio_render_fn_hint(hint_layer, led_min, led_max);
            return false;
        }
    }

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

    if (g_bt_eco_active && !g_signalrgb_stream_active && !g_studio_idle_sleeping && rgb_matrix_is_enabled()) {
        if (g_studio_cfg.bt_eco_action == STUDIO_ECO_ACTION_OFF) {
            for (uint8_t i = led_min; i < led_max && i < STUDIO_ART_LEDS; i++) {
                rgb_matrix_set_color(i, 0, 0, 0);
            }
#if LOGO_LED_ENABLE
            if (led_max >= RGB_MATRIX_LED_COUNT) {
                Logo_Led_Update();
            }
#endif
            return false;
        }

        for (uint8_t i = led_min; i < led_max && i < STUDIO_ART_LEDS; i++) {
            rgb_matrix_set_color(
                i,
                studio_dim_channel(rgb_matrix_ws2812_array[i].r),
                studio_dim_channel(rgb_matrix_ws2812_array[i].g),
                studio_dim_channel(rgb_matrix_ws2812_array[i].b));
        }
    }
    return true;
}
