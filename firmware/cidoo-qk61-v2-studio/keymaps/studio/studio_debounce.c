/* Copyright 2026 CIDOO QK61 V2 Studio
 *
 * Runtime-tunable per-key debounce supporting:
 *   mode 0: Asymmetric Eager-Press / Defer-Release (Esports 1-2ms, Standard 5ms)
 *   mode 1: Symmetric Defer-Per-Key (Safe / Anti-DoubleClick 8ms+)
 */
#include "debounce.h"
#include "matrix.h"
#include "timer.h"
#include <string.h>

#define STUDIO_DEBOUNCE_MAX_KEYS (MATRIX_ROWS_PER_HAND * MATRIX_COLS)

enum {
    STUDIO_PHASE_IDLE          = 0,
    STUDIO_PHASE_PRESS_LOCKOUT = 1,
    STUDIO_PHASE_DEFER         = 2,
};

volatile uint8_t g_studio_debounce_mode = 0; // 0 = Asym Eager/Defer, 1 = Sym Defer
volatile uint8_t g_studio_debounce_ms   = 5; // 1..25 ms

static fast_timer_t s_key_timers[STUDIO_DEBOUNCE_MAX_KEYS];
static uint8_t      s_key_phase[STUDIO_DEBOUNCE_MAX_KEYS];
static bool         s_any_debouncing = false;

void studio_debounce_set_config(uint8_t mode, uint8_t ms) {
    if (ms < 1) {
        ms = 1;
    } else if (ms > 25) {
        ms = 25;
    }
    g_studio_debounce_mode = mode ? 1 : 0;
    g_studio_debounce_ms   = ms;
}

void debounce_init(void) {
    memset(s_key_timers, 0, sizeof(s_key_timers));
    memset(s_key_phase, 0, sizeof(s_key_phase));
    s_any_debouncing = false;
}

bool debounce(matrix_row_t raw[], matrix_row_t cooked[], bool changed) {
    if (!changed && !s_any_debouncing) {
        return false;
    }

    const uint8_t mode             = g_studio_debounce_mode;
    const uint8_t ms               = g_studio_debounce_ms ? g_studio_debounce_ms : 1;
    bool          cooked_changed   = false;
    bool          still_debouncing = false;

    for (uint8_t row = 0; row < MATRIX_ROWS_PER_HAND; row++) {
        const matrix_row_t raw_row    = raw[row];
        matrix_row_t       cooked_row = cooked[row];

        if (raw_row == cooked_row && !s_any_debouncing) {
            continue;
        }

        for (uint8_t col = 0; col < MATRIX_COLS; col++) {
            const uint16_t     idx       = (uint16_t)row * MATRIX_COLS + col;
            const matrix_row_t mask      = (MATRIX_ROW_SHIFTER << col);
            const bool         raw_on    = (raw_row & mask) != 0;
            const bool         cooked_on = (cooked_row & mask) != 0;
            uint8_t            phase     = s_key_phase[idx];

            if (mode == 0) {
                // Asymmetric Eager-Press / Defer-Release
                if (phase == STUDIO_PHASE_IDLE) {
                    if (raw_on && !cooked_on) {
                        cooked_row |= mask;
                        cooked_changed    = true;
                        s_key_phase[idx]  = STUDIO_PHASE_PRESS_LOCKOUT;
                        s_key_timers[idx] = timer_read_fast();
                    } else if (!raw_on && cooked_on) {
                        s_key_phase[idx]  = STUDIO_PHASE_DEFER;
                        s_key_timers[idx] = timer_read_fast();
                    }
                } else if (phase == STUDIO_PHASE_PRESS_LOCKOUT) {
                    if (timer_elapsed_fast(s_key_timers[idx]) >= ms) {
                        if (!raw_on && cooked_on) {
                            s_key_phase[idx]  = STUDIO_PHASE_DEFER;
                            s_key_timers[idx] = timer_read_fast();
                        } else {
                            s_key_phase[idx] = STUDIO_PHASE_IDLE;
                        }
                    }
                } else {
                    // STUDIO_PHASE_DEFER (release defer)
                    if (raw_on) {
                        s_key_phase[idx] = STUDIO_PHASE_IDLE;
                    } else if (timer_elapsed_fast(s_key_timers[idx]) >= ms) {
                        cooked_row &= (matrix_row_t)~mask;
                        cooked_changed   = true;
                        s_key_phase[idx] = STUDIO_PHASE_IDLE;
                    }
                }
            } else {
                // Symmetric Defer-Per-Key (anti-doubleclick)
                if (raw_on == cooked_on) {
                    s_key_phase[idx] = STUDIO_PHASE_IDLE;
                } else if (phase == STUDIO_PHASE_IDLE) {
                    s_key_phase[idx]  = STUDIO_PHASE_DEFER;
                    s_key_timers[idx] = timer_read_fast();
                } else if (timer_elapsed_fast(s_key_timers[idx]) >= ms) {
                    if (raw_on) {
                        cooked_row |= mask;
                    } else {
                        cooked_row &= (matrix_row_t)~mask;
                    }
                    cooked_changed   = true;
                    s_key_phase[idx] = STUDIO_PHASE_IDLE;
                }
            }

            if (s_key_phase[idx] != STUDIO_PHASE_IDLE) {
                still_debouncing = true;
            }
        }

        cooked[row] = cooked_row;
    }

    s_any_debouncing = still_debouncing;
    return cooked_changed;
}
